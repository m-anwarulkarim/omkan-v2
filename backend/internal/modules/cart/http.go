package cart

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Item struct {
	VariantID   string `json:"variant_id"`
	ProductID   string `json:"product_id"`
	ProductName string `json:"product_name"`
	SKU         string `json:"sku"`
	Quantity    int    `json:"quantity"`
	PriceMinor  int64  `json:"price_minor"`
	Currency    string `json:"currency"`
	Available   int64  `json:"available"`
}

func (h Handler) Get(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var cartID, currency string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text,currency FROM commerce.carts WHERE customer_id=$1::uuid`, user.ID).Scan(&cartID, &currency)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"items": []Item{}}})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT ci.variant_id::text,p.id::text,p.name,v.sku,ci.quantity,v.price_minor,v.currency,
        COALESCE(b.on_hand-b.reserved,0) FROM commerce.cart_items ci
        JOIN catalog.variants v ON v.id=ci.variant_id JOIN catalog.products p ON p.id=v.product_id
        LEFT JOIN catalog.inventory_balances b ON b.variant_id=v.id
        WHERE ci.cart_id=$1::uuid ORDER BY ci.added_at,ci.variant_id`, cartID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Item{}
	for rows.Next() {
		var item Item
		if err := rows.Scan(&item.VariantID, &item.ProductID, &item.ProductName, &item.SKU, &item.Quantity, &item.PriceMinor, &item.Currency, &item.Available); err != nil {
			unavailable(w)
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": cartID, "currency": currency, "items": items}})
}

func (h Handler) PutItem(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		VariantID string `json:"variant_id"`
		Quantity  int    `json:"quantity"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.VariantID) || input.Quantity < 1 || input.Quantity > 100 {
		httpx.Error(w, 400, "invalid cart item")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var currency string
	var available int64
	err = tx.QueryRowContext(req.Context(), `SELECT v.currency,COALESCE(b.on_hand-b.reserved,0)
        FROM catalog.variants v JOIN catalog.products p ON p.id=v.product_id
        LEFT JOIN catalog.inventory_balances b ON b.variant_id=v.id
        WHERE v.id=$1::uuid AND v.is_active AND p.status='published' AND p.deleted_at IS NULL`, input.VariantID).Scan(&currency, &available)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "variant not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if available < int64(input.Quantity) {
		httpx.Error(w, 409, "insufficient stock")
		return
	}
	var cartID, cartCurrency string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.carts(customer_id,currency) VALUES($1::uuid,$2)
        ON CONFLICT (customer_id) WHERE customer_id IS NOT NULL DO UPDATE SET updated_at=now()
        RETURNING id::text,currency`, user.ID, currency).Scan(&cartID, &cartCurrency)
	if err != nil {
		unavailable(w)
		return
	}
	if cartCurrency != currency {
		httpx.Error(w, 409, "cart currency differs from variant")
		return
	}
	_, err = tx.ExecContext(req.Context(), `INSERT INTO commerce.cart_items(cart_id,variant_id,quantity)
        VALUES($1::uuid,$2::uuid,$3) ON CONFLICT (cart_id,variant_id) DO UPDATE SET quantity=EXCLUDED.quantity`, cartID, input.VariantID, input.Quantity)
	if err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"variant_id": input.VariantID, "quantity": input.Quantity}})
}

func (h Handler) DeleteItem(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "variantID")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid variant id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var cartID string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM commerce.carts WHERE customer_id=$1::uuid FOR UPDATE`, user.ID).Scan(&cartID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "cart item not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	result, err := tx.ExecContext(req.Context(), `DELETE FROM commerce.cart_items WHERE cart_id=$1::uuid AND variant_id=$2::uuid`, cartID, id)
	if err != nil {
		unavailable(w)
		return
	}
	n, _ := result.RowsAffected()
	if n == 0 {
		httpx.Error(w, 404, "cart item not found")
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "cart unavailable") }
