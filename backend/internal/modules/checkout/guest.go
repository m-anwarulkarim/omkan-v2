package checkout

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// GuestCheckoutEnabled returns true by default unless admin explicitly sets checkout.guest_enabled = 'false'.
func GuestCheckoutEnabled(ctx context.Context, db *sql.DB) bool {
	if db == nil {
		return true
	}
	var raw string
	err := db.QueryRowContext(ctx, `SELECT value #>> '{}' FROM system_settings WHERE key='checkout.guest_enabled'`).Scan(&raw)
	if err != nil {
		return true
	}
	v := strings.ToLower(strings.TrimSpace(raw))
	return v != "false" && v != "0" && v != "no"
}

func (h Handler) PlaceGuestOrder(w http.ResponseWriter, req *http.Request) {
	if !GuestCheckoutEnabled(req.Context(), h.DB) {
		httpx.Error(w, http.StatusForbidden, "guest checkout is disabled; login required")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 32<<10)
	var input struct {
		CustomerName    string `json:"customer_name"`
		CustomerPhone   string `json:"customer_phone"`
		CustomerEmail   string `json:"customer_email"`
		ShippingAddress string `json:"shipping_address"`
		City            string `json:"city"`
		Note            string `json:"note"`
		PaymentMethod   string `json:"payment_method"`
		Items           []struct {
			VariantID string `json:"variant_id"`
			Quantity  int    `json:"quantity"`
		} `json:"items"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid checkout payload")
		return
	}
	name := strings.TrimSpace(input.CustomerName)
	phone := strings.TrimSpace(input.CustomerPhone)
	addr := strings.TrimSpace(input.ShippingAddress)
	if len(name) < 2 || len(phone) < 6 || len(addr) < 5 || len(input.Items) == 0 || len(input.Items) > 50 {
		httpx.Error(w, 400, "name, phone, shipping_address, and at least one item are required")
		return
	}

	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "checkout unavailable")
		return
	}
	defer tx.Rollback()

	type resolvedLine struct {
		variantID   string
		productID   string
		shopID      sql.NullString
		sku         string
		productName string
		currency    string
		priceMinor  int64
		quantity    int
		lineTotal   int64
	}
	lines := make([]resolvedLine, 0, len(input.Items))
	var subtotal int64
	currency := "BDT"

	for _, it := range input.Items {
		if !httpx.ValidUUID(it.VariantID) || it.Quantity <= 0 || it.Quantity > 100 {
			httpx.Error(w, 400, "invalid cart item")
			return
		}
		var rl resolvedLine
		var onHand, reserved int64
		err := tx.QueryRowContext(req.Context(), `SELECT v.id::text, p.id::text, p.shop_id::text, v.sku, p.name, v.currency, v.price_minor, b.on_hand, b.reserved
			FROM catalog.variants v
			JOIN catalog.products p ON p.id=v.product_id
			JOIN catalog.inventory_balances b ON b.variant_id=v.id
			WHERE v.id=$1::uuid AND v.is_active AND p.status='published' AND p.deleted_at IS NULL
			FOR UPDATE OF b`, it.VariantID).
			Scan(&rl.variantID, &rl.productID, &rl.shopID, &rl.sku, &rl.productName, &rl.currency, &rl.priceMinor, &onHand, &reserved)
		if errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 404, "product variant unavailable")
			return
		}
		if err != nil {
			httpx.Error(w, 503, "checkout unavailable")
			return
		}
		if onHand-reserved < int64(it.Quantity) {
			httpx.Error(w, 409, fmt.Sprintf("insufficient stock for %s", rl.productName))
			return
		}
		rl.quantity = it.Quantity
		rl.lineTotal = rl.priceMinor * int64(it.Quantity)
		subtotal += rl.lineTotal
		currency = rl.currency
		lines = append(lines, rl)

		if _, err := tx.ExecContext(req.Context(), `UPDATE catalog.inventory_balances SET reserved=reserved+$2 WHERE variant_id=$1::uuid`, rl.variantID, rl.quantity); err != nil {
			httpx.Error(w, 503, "checkout unavailable")
			return
		}
	}

	guestContact, _ := json.Marshal(map[string]any{
		"name":  name,
		"phone": phone,
		"email": strings.TrimSpace(input.CustomerEmail),
	})
	shippingSnap, _ := json.Marshal(map[string]any{
		"recipient_name": name,
		"phone":          phone,
		"address":        addr,
		"city":           strings.TrimSpace(input.City),
		"payment_method": strings.TrimSpace(input.PaymentMethod),
	})

	randBytes := make([]byte, 4)
	_, _ = rand.Read(randBytes)
	suffix := strings.ToUpper(hex.EncodeToString(randBytes))
	checkoutKey := fmt.Sprintf("guest-%d-%s", time.Now().UnixNano(), suffix)
	orderNumber := fmt.Sprintf("ORD-%s-%s", time.Now().Format("20060102"), suffix)

	var groupID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.order_groups(guest_contact, checkout_key, currency, grand_total_minor)
		VALUES($1::jsonb, $2, $3, $4) RETURNING id::text`, guestContact, checkoutKey, currency, subtotal).Scan(&groupID)
	if err != nil {
		httpx.Error(w, 503, "failed to create order group")
		return
	}

	var orderID string
	var shopArg any
	if len(lines) > 0 && lines[0].shopID.Valid {
		shopArg = lines[0].shopID.String
	}
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.orders
		(order_group_id, order_number, shop_id, order_channel, status, fulfillment_status, currency, subtotal_minor, discount_minor, shipping_minor, tax_minor, total_minor, shipping_address_snapshot, customer_note)
		VALUES($1::uuid, $2, $3, 'web', 'pending', 'unfulfilled', $4, $5, 0, 0, 0, $5, $6::jsonb, $7)
		RETURNING id::text`, groupID, orderNumber, shopArg, currency, subtotal, shippingSnap, strings.TrimSpace(input.Note)).Scan(&orderID)
	if err != nil {
		httpx.Error(w, 503, "failed to create order")
		return
	}

	for _, rl := range lines {
		itemSnap, _ := json.Marshal(map[string]any{"sku": rl.sku, "name": rl.productName})
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO commerce.order_items
			(order_id, variant_id, product_id, sku_snapshot, name_snapshot, quantity, unit_price_minor, discount_minor, tax_minor, line_total_minor, currency, item_snapshot)
			VALUES($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, 0, 0, $8, $9, $10::jsonb)`,
			orderID, rl.variantID, rl.productID, rl.sku, rl.productName, rl.quantity, rl.priceMinor, rl.lineTotal, rl.currency, itemSnap); err != nil {
			httpx.Error(w, 503, "failed to save order item")
			return
		}
	}

	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "failed to commit order")
		return
	}

	httpx.Write(w, http.StatusCreated, map[string]any{
		"success": true,
		"data": map[string]any{
			"order_group_id": groupID,
			"order_id":       orderID,
			"order_number":   orderNumber,
			"total_minor":    subtotal,
			"currency":       currency,
			"status":         "pending",
		},
	})
}
