package checkout

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"sort"
	"strings"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type placedOrder struct {
	ID          string `json:"id"`
	OrderNumber string `json:"order_number"`
}

type placedGroup struct {
	ID            string        `json:"id"`
	QuoteID       string        `json:"quote_id"`
	Currency      string        `json:"currency"`
	TotalMinor    int64         `json:"total_minor"`
	PaymentMethod string        `json:"payment_method"`
	Orders        []placedOrder `json:"orders"`
}

// PlaceCODOrder is deliberately limited to an explicitly enabled COD method.
// The entire group, seller orders, reservations, payment intent and cart clear
// commit together; provider capture and COD settlement are separate workflows.
func (h Handler) PlaceCODOrder(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	key := strings.TrimSpace(req.Header.Get("Idempotency-Key"))
	if !httpx.ValidIdempotencyKey(key) {
		httpx.Error(w, 400, "Idempotency-Key must be 16 to 128 safe characters")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		QuoteID       string `json:"quote_id"`
		PaymentMethod string `json:"payment_method"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		!httpx.ValidUUID(input.QuoteID) ||
		(input.PaymentMethod != "cod" && input.PaymentMethod != "wallet" && input.PaymentMethod != "online") {
		httpx.Error(w, 400, "invalid checkout request")
		return
	}
	checkoutKey := "customer:" + user.ID + ":" + key
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	if existing, found, err := existingGroup(req, tx, checkoutKey, user.ID); err != nil {
		unavailable(w)
		return
	} else if found {
		if existing.QuoteID != input.QuoteID {
			httpx.Error(w, 409, "idempotency key belongs to another quote")
			return
		}
		respondGroup(w, req, tx, existing, true)
		return
	}
	var snapshot []byte
	var quoteCartID, quoteCurrency string
	var quotedTotal int64
	err = tx.QueryRowContext(req.Context(), `SELECT snapshot,cart_id::text,currency,total_minor
		FROM commerce.checkout_quotes WHERE id=$1::uuid AND customer_id=$2::uuid
		AND expires_at>clock_timestamp() FOR UPDATE`, input.QuoteID, user.ID).
		Scan(&snapshot, &quoteCartID, &quoteCurrency, &quotedTotal)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "quote expired or unavailable")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var quote Quote
	if json.Unmarshal(snapshot, &quote) != nil || quote.Currency != quoteCurrency || quote.TotalMinor != quotedTotal {
		httpx.Error(w, 409, "quote snapshot is invalid")
		return
	}
	var priorGroup string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM commerce.order_groups
		WHERE checkout_quote_id=$1::uuid`, input.QuoteID).Scan(&priorGroup)
	if err == nil {
		httpx.Error(w, 409, "quote has already been submitted")
		return
	}
	if !errors.Is(err, sql.ErrNoRows) {
		unavailable(w)
		return
	}
	var cartID, cartCurrency string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text,currency FROM commerce.carts
		WHERE customer_id=$1::uuid FOR UPDATE`, user.ID).Scan(&cartID, &cartCurrency)
	if errors.Is(err, sql.ErrNoRows) || cartID != quoteCartID || cartCurrency != quote.Currency {
		httpx.Error(w, 409, "cart changed after quote")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var methodID any
	if input.PaymentMethod == "cod" {
		var codMethodID string
		err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM payments.methods
			WHERE code='cod' AND is_enabled FOR SHARE`).Scan(&codMethodID)
		if errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 409, "cash on delivery is not enabled")
			return
		}
		if err != nil {
			unavailable(w)
			return
		}
		methodID = codMethodID
	}
	if err := revalidateQuote(req.Context(), tx, user.ID, cartID, quote); err != nil {
		if errors.Is(err, ErrQuoteChanged) || errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 409, "cart, stock, price or address changed; request a new quote")
		} else {
			unavailable(w)
		}
		return
	}
	var result placedGroup
	result.QuoteID, result.Currency, result.TotalMinor = input.QuoteID, quote.Currency, quote.TotalMinor
	result.PaymentMethod, result.Orders = input.PaymentMethod, []placedOrder{}
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.order_groups
		(customer_id,checkout_quote_id,checkout_key,currency,grand_total_minor)
		VALUES($1::uuid,$2::uuid,$3,$4,$5) RETURNING id::text`,
		user.ID, input.QuoteID, checkoutKey, quote.Currency, quote.TotalMinor).Scan(&result.ID)
	if err != nil {
		writeConflictOrUnavailable(w, err)
		return
	}
	groups, keys, ok := splitByShop(quote.Lines)
	if !ok {
		httpx.Error(w, 409, "quote totals are invalid")
		return
	}
	remainingDiscount := quote.DiscountMinor
	for _, shopID := range keys {
		part := groups[shopID]
		var order placedOrder
		var shop any
		if shopID != "" {
			shop = shopID
		}
		orderDiscount := distributeDiscount(quote.DiscountMinor, quote.SubtotalMinor, part.subtotal, shopID == keys[len(keys)-1], &remainingDiscount)
		orderTotal := part.total - orderDiscount
		if orderTotal < 0 {
			orderTotal = 0
		}
		shippingSnapshot, _ := json.Marshal(map[string]any{"mode": quote.ShippingMode, "amount_minor": part.shipping})
		err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.orders
			(order_group_id,order_number,shop_id,order_channel,status,currency,
			subtotal_minor,discount_minor,shipping_minor,tax_minor,total_minor,original_total_minor,shipping_address_snapshot,shipping_rate_snapshot)
			VALUES($1::uuid,'OM-'||replace(gen_random_uuid()::text,'-',''),$2::uuid,'web','pending',$3,
			$4,$5,$6,$7,$8,$8,$9::jsonb,$10::jsonb) RETURNING id::text,order_number`,
			result.ID, shop, quote.Currency, part.subtotal, orderDiscount, part.shipping, part.tax, orderTotal,
			[]byte(quote.Address), shippingSnapshot).Scan(&order.ID, &order.OrderNumber)
		if err != nil {
			writeConflictOrUnavailable(w, err)
			return
		}
		for _, line := range part.lines {
			var itemID string
			itemSnapshot, _ := json.Marshal(map[string]any{"quote_id": input.QuoteID, "shipping_minor": line.ShippingMinor})
			err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.order_items
				(order_id,variant_id,product_id,sku_snapshot,name_snapshot,quantity,unit_price_minor,
				tax_minor,line_total_minor,currency,item_snapshot)
				VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10,$11::jsonb) RETURNING id::text`,
				order.ID, line.VariantID, line.ProductID, line.SKU, line.Name, line.Quantity,
				line.UnitPrice, line.TaxMinor, line.TotalMinor, quote.Currency, itemSnapshot).Scan(&itemID)
			if err != nil {
				unavailable(w)
				return
			}
			var reserved int64
			err = tx.QueryRowContext(req.Context(), `UPDATE catalog.inventory_balances
				SET reserved=reserved+$1,updated_at=now()
				WHERE variant_id=$2::uuid AND on_hand-reserved >= $1 RETURNING reserved`,
				line.Quantity, line.VariantID).Scan(&reserved)
			if errors.Is(err, sql.ErrNoRows) {
				httpx.Error(w, 409, "stock changed after quote")
				return
			}
			if err != nil {
				unavailable(w)
				return
			}
			if _, err := tx.ExecContext(req.Context(), `INSERT INTO catalog.stock_reservations
				(order_item_id,variant_id,quantity) VALUES($1::uuid,$2::uuid,$3)`,
				itemID, line.VariantID, line.Quantity); err != nil {
				unavailable(w)
				return
			}
		}
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO commerce.order_events
			(order_id,event_type,to_status,source_type,source_id,operation_key,actor_id)
			VALUES($1::uuid,'created','pending','checkout',$2,$3,$4::uuid)`,
			order.ID, result.ID, "order-created:"+order.ID, user.ID); err != nil {
			unavailable(w)
			return
		}
		result.Orders = append(result.Orders, order)
	}
	intentStatus := "pending"
	if input.PaymentMethod == "wallet" {
		var walletBalance int64
		if err := tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(delta_minor),0)
			FROM loyalty.wallet_entries WHERE user_id=$1::uuid AND currency=$2`, user.ID, quote.Currency).Scan(&walletBalance); err != nil {
			unavailable(w)
			return
		}
		if walletBalance < quote.TotalMinor {
			httpx.Error(w, 409, "insufficient wallet balance")
			return
		}
		if quote.TotalMinor > 0 {
			if _, err := tx.ExecContext(req.Context(), `INSERT INTO loyalty.wallet_entries
				(user_id,currency,delta_minor,reason,source_domain,source_id,operation_key)
				VALUES($1::uuid,$2,$3,'order_payment','checkout',$4,$5)`,
				user.ID, quote.Currency, -quote.TotalMinor, result.ID, "wallet_checkout:"+result.ID); err != nil {
				unavailable(w)
				return
			}
		}
		intentStatus = "captured"
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO payments.intents
		(order_group_id,method_id,amount_minor,currency,status,operation_key)
		VALUES($1::uuid,$2::uuid,$3,$4,$5,$6)`,
		result.ID, methodID, quote.TotalMinor, quote.Currency, intentStatus, input.PaymentMethod+":"+result.ID); err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO outbox_events
		(event_type,aggregate_type,aggregate_id,payload)
		VALUES('order_group.created','order_group',$1,jsonb_build_object('order_group_id',$1::text))`, result.ID); err != nil {
		unavailable(w)
		return
	}
	if quote.CouponID != nil && quote.DiscountMinor > 0 {
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO marketing.coupon_redemptions
			(coupon_id,order_group_id,customer_id,discount_minor) VALUES($1::uuid,$2::uuid,$3::uuid,$4)`,
			*quote.CouponID, result.ID, user.ID, quote.DiscountMinor); err != nil {
			unavailable(w)
			return
		}
	}
	if _, err := tx.ExecContext(req.Context(), `DELETE FROM commerce.cart_coupons WHERE cart_id=$1::uuid`, cartID); err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `DELETE FROM commerce.cart_items WHERE cart_id=$1::uuid`, cartID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		writeConflictOrUnavailable(w, err)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": result})
}

func existingGroup(req *http.Request, tx *sql.Tx, checkoutKey, userID string) (placedGroup, bool, error) {
	var result placedGroup
	err := tx.QueryRowContext(req.Context(), `SELECT id::text,checkout_quote_id::text,currency,grand_total_minor
		FROM commerce.order_groups WHERE checkout_key=$1 AND customer_id=$2::uuid`, checkoutKey, userID).
		Scan(&result.ID, &result.QuoteID, &result.Currency, &result.TotalMinor)
	if errors.Is(err, sql.ErrNoRows) {
		return placedGroup{}, false, nil
	}
	result.PaymentMethod = "cod"
	return result, err == nil, err
}

func respondGroup(w http.ResponseWriter, req *http.Request, tx *sql.Tx, group placedGroup, replayed bool) {
	rows, err := tx.QueryContext(req.Context(), `SELECT id::text,order_number FROM commerce.orders
		WHERE order_group_id=$1::uuid ORDER BY order_number`, group.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	group.Orders = []placedOrder{}
	for rows.Next() {
		var order placedOrder
		if err := rows.Scan(&order.ID, &order.OrderNumber); err != nil {
			unavailable(w)
			return
		}
		group.Orders = append(group.Orders, order)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": group, "replayed": replayed})
}

type shopPart struct {
	lines           []QuoteLine
	subtotal, tax   int64
	shipping, total int64
}

func splitByShop(lines []QuoteLine) (map[string]*shopPart, []string, bool) {
	groups := make(map[string]*shopPart)
	for _, line := range lines {
		key := ""
		if line.ShopID != nil {
			key = *line.ShopID
		}
		part := groups[key]
		if part == nil {
			part = &shopPart{}
			groups[key] = part
		}
		var ok bool
		if part.subtotal, ok = safeSum(part.subtotal, line.SubtotalMinor); !ok {
			return nil, nil, false
		}
		if part.tax, ok = safeSum(part.tax, line.TaxMinor); !ok {
			return nil, nil, false
		}
		if part.shipping, ok = safeSum(part.shipping, line.ShippingMinor); !ok {
			return nil, nil, false
		}
		if part.total, ok = safeSum(part.total, line.TotalMinor); !ok {
			return nil, nil, false
		}
		part.lines = append(part.lines, line)
	}
	keys := make([]string, 0, len(groups))
	for key := range groups {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	return groups, keys, len(groups) > 0
}

func writeConflictOrUnavailable(w http.ResponseWriter, err error) {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" {
		httpx.Error(w, 409, "checkout was already submitted; retry with the same idempotency key")
		return
	}
	unavailable(w)
}

func distributeDiscount(totalDiscount, grandSubtotal, shopSubtotal int64, isLast bool, remaining *int64) int64 {
	if totalDiscount <= 0 || *remaining <= 0 || grandSubtotal <= 0 {
		return 0
	}
	if isLast {
		d := *remaining
		*remaining = 0
		return d
	}
	share := (totalDiscount * shopSubtotal) / grandSubtotal
	if share > *remaining {
		share = *remaining
	}
	*remaining -= share
	return share
}
