package checkout

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"math"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/shipping"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type QuoteLine struct {
	VariantID     string  `json:"variant_id"`
	ProductID     string  `json:"product_id"`
	ShopID        *string `json:"shop_id"`
	Name          string  `json:"name"`
	SKU           string  `json:"sku"`
	Quantity      int64   `json:"quantity"`
	UnitPrice     int64   `json:"unit_price_minor"`
	SubtotalMinor int64   `json:"subtotal_minor"`
	TaxMinor      int64   `json:"tax_minor"`
	ShippingMinor int64   `json:"shipping_minor"`
	TotalMinor    int64   `json:"total_minor"`
}

type Quote struct {
	ID            string          `json:"id"`
	AddressID     string          `json:"address_id"`
	Currency      string          `json:"currency"`
	Address       json.RawMessage `json:"shipping_address"`
	ShippingMode  string          `json:"shipping_mode"`
	CouponID      *string         `json:"coupon_id,omitempty"`
	CouponCode    *string         `json:"coupon_code,omitempty"`
	SubtotalMinor int64           `json:"subtotal_minor"`
	DiscountMinor int64           `json:"discount_minor"`
	TaxMinor      int64           `json:"tax_minor"`
	ShippingMinor int64           `json:"shipping_minor"`
	TotalMinor    int64           `json:"total_minor"`
	Lines         []QuoteLine     `json:"lines"`
	ExpiresAt     time.Time       `json:"expires_at"`
}

func (h Handler) CreateQuote(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		AddressID string `json:"address_id"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.AddressID) {
		httpx.Error(w, 400, "invalid shipping address")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var cartID, currency string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text,currency FROM commerce.carts
		WHERE customer_id=$1::uuid FOR UPDATE`, user.ID).Scan(&cartID, &currency)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "cart is empty")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var shippingMode string
	err = tx.QueryRowContext(req.Context(), `SELECT value #>> '{}' FROM system_settings WHERE key='shipping_type'`).Scan(&shippingMode)
	if errors.Is(err, sql.ErrNoRows) || (err == nil && shippingMode != "product_wise_shipping") {
		httpx.Error(w, 409, "configured shipping mode is not available for quotes")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var recent int64
	if err := tx.QueryRowContext(req.Context(), `SELECT count(*) FROM commerce.checkout_quotes
		WHERE customer_id=$1::uuid AND created_at >= now()-interval '10 minutes'`, user.ID).Scan(&recent); err != nil {
		unavailable(w)
		return
	}
	if recent >= 20 {
		httpx.Error(w, 429, "too many recent quotes")
		return
	}
	var address []byte
	err = tx.QueryRowContext(req.Context(), `SELECT jsonb_build_object(
		'recipient_name',recipient_name,'phone',phone,'line1',line1,'line2',line2,
		'country_id',country_id,'state_id',state_id,'city_id',city_id,'area_id',area_id,'postal_code',postal_code)
		FROM identity.addresses WHERE id=$1::uuid AND user_id=$2::uuid
		AND country_id IS NOT NULL AND length(trim(COALESCE(recipient_name,''))) >= 2
		AND length(trim(COALESCE(phone,''))) >= 7
		AND EXISTS(SELECT 1 FROM geo.countries c WHERE c.id=identity.addresses.country_id AND c.is_active)`, input.AddressID, user.ID).Scan(&address)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 422, "shipping address is incomplete or unavailable")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	rows, err := tx.QueryContext(req.Context(), `SELECT ci.variant_id::text,p.id::text,p.shop_id::text,p.name,v.sku,ci.quantity,
		v.price_minor,v.currency,COALESCE(b.on_hand-b.reserved,0),sr.amount_minor,sr.currency,sr.multiply_by_quantity,
		(p.status='published' AND p.product_type='physical' AND p.deleted_at IS NULL AND v.is_active
		AND (p.shop_id IS NULL OR (sh.status='active' AND sp.verification_status='approved'))),
		CASE WHEN v.price_minor <= 1000000000000 AND ci.quantity <= 100 THEN ROUND(v.price_minor::numeric*ci.quantity*COALESCE((SELECT SUM(t.rate_percent)
			FROM catalog.product_taxes pt JOIN catalog.taxes t ON t.id=pt.tax_id
			WHERE pt.product_id=p.id AND t.is_active),0)/100)::bigint ELSE 0 END
		FROM commerce.cart_items ci JOIN catalog.variants v ON v.id=ci.variant_id
		JOIN catalog.products p ON p.id=v.product_id
		LEFT JOIN catalog.inventory_balances b ON b.variant_id=v.id
		LEFT JOIN shipping.product_rules sr ON sr.product_id=p.id
		LEFT JOIN sellers.shops sh ON sh.id=p.shop_id
		LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE ci.cart_id=$1::uuid ORDER BY ci.added_at,ci.variant_id`, cartID)
	if err != nil {
		unavailable(w)
		return
	}
	quote := Quote{AddressID: input.AddressID, Currency: currency, Address: address, ShippingMode: "product_wise_shipping", Lines: []QuoteLine{}}
	for rows.Next() {
		var line QuoteLine
		var shop, ruleCurrency sql.NullString
		var ruleAmount sql.NullInt64
		var ruleMultiply sql.NullBool
		var available, tax int64
		var lineCurrency string
		var active bool
		if err := rows.Scan(&line.VariantID, &line.ProductID, &shop, &line.Name, &line.SKU, &line.Quantity,
			&line.UnitPrice, &lineCurrency, &available, &ruleAmount, &ruleCurrency, &ruleMultiply, &active, &tax); err != nil {
			rows.Close()
			unavailable(w)
			return
		}
		if !active || !ruleAmount.Valid || !ruleCurrency.Valid || !ruleMultiply.Valid || lineCurrency != currency ||
			ruleCurrency.String != currency || line.Quantity < 1 || line.Quantity > 100 || available < line.Quantity ||
			line.UnitPrice < 0 || line.UnitPrice > 1_000_000_000_000 || line.UnitPrice > math.MaxInt64/line.Quantity || tax < 0 {
			rows.Close()
			httpx.Error(w, 409, "cart item, stock or product shipping is unavailable")
			return
		}
		if shop.Valid {
			line.ShopID = &shop.String
		}
		line.SubtotalMinor = line.UnitPrice * line.Quantity
		line.TaxMinor = tax
		line.ShippingMinor, err = shipping.ProductWiseCost(ruleAmount.Int64, line.Quantity, ruleMultiply.Bool)
		if err != nil || !addLine(&quote, &line) {
			rows.Close()
			httpx.Error(w, 409, "quote total exceeds the supported amount")
			return
		}
		quote.Lines = append(quote.Lines, line)
		if len(quote.Lines) > 100 {
			rows.Close()
			httpx.Error(w, 409, "cart has too many items for one quote")
			return
		}
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		unavailable(w)
		return
	}
	rows.Close()
	if len(quote.Lines) == 0 {
		httpx.Error(w, 409, "cart is empty")
		return
	}
	couponRes, err := resolveCartCoupon(req.Context(), tx, cartID, user.ID, currency, quote.SubtotalMinor)
	if errors.Is(err, ErrQuoteChanged) {
		httpx.Error(w, 422, "attached coupon is no longer valid for this cart")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	quote.CouponID = couponRes.CouponID
	quote.CouponCode = couponRes.CouponCode
	quote.DiscountMinor = couponRes.DiscountMinor
	if quote.DiscountMinor > 0 {
		if quote.DiscountMinor > quote.TotalMinor {
			quote.TotalMinor = 0
		} else {
			quote.TotalMinor -= quote.DiscountMinor
		}
	}
	quote.ExpiresAt = time.Now().UTC().Add(10 * time.Minute)
	snapshot, err := json.Marshal(quote)
	if err != nil {
		unavailable(w)
		return
	}
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.checkout_quotes
		(cart_id,customer_id,currency,total_minor,snapshot,expires_at)
		VALUES($1::uuid,$2::uuid,$3,$4,$5::jsonb,$6) RETURNING id::text`,
		cartID, user.ID, currency, quote.TotalMinor, snapshot, quote.ExpiresAt).Scan(&quote.ID)
	if err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": quote})
}

func (h Handler) GetQuote(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid quote id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var snapshot []byte
	var expires time.Time
	err := h.DB.QueryRowContext(req.Context(), `SELECT snapshot,expires_at FROM commerce.checkout_quotes
		WHERE id=$1::uuid AND customer_id=$2::uuid AND expires_at>now()`, id, user.ID).Scan(&snapshot, &expires)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "quote not found or expired")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var quote Quote
	if err := json.Unmarshal(snapshot, &quote); err != nil {
		unavailable(w)
		return
	}
	quote.ID = id
	quote.ExpiresAt = expires
	httpx.Write(w, 200, map[string]any{"success": true, "data": quote})
}

func addLine(quote *Quote, line *QuoteLine) bool {
	lineTotal, ok := safeSum(line.SubtotalMinor, line.TaxMinor)
	if !ok {
		return false
	}
	lineTotal, ok = safeSum(lineTotal, line.ShippingMinor)
	if !ok {
		return false
	}
	line.TotalMinor = lineTotal
	if quote.SubtotalMinor, ok = safeSum(quote.SubtotalMinor, line.SubtotalMinor); !ok {
		return false
	}
	if quote.TaxMinor, ok = safeSum(quote.TaxMinor, line.TaxMinor); !ok {
		return false
	}
	if quote.ShippingMinor, ok = safeSum(quote.ShippingMinor, line.ShippingMinor); !ok {
		return false
	}
	quote.TotalMinor, ok = safeSum(quote.TotalMinor, lineTotal)
	return ok
}

func safeSum(a, b int64) (int64, bool) {
	if a < 0 || b < 0 || a > math.MaxInt64-b {
		return 0, false
	}
	return a + b, true
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "checkout quote unavailable") }
