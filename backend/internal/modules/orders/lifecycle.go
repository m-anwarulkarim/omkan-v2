package orders

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

var sellerAllowedTransitions = map[string][]string{
	"pending":   {"confirmed", "cancelled"},
	"confirmed": {"packed", "cancelled"},
	"packed":    {"ready_to_ship"},
}

var adminAllowedTransitions = map[string][]string{
	"pending":       {"confirmed", "cancelled"},
	"confirmed":     {"packed", "ready_to_ship", "cancelled"},
	"packed":        {"ready_to_ship", "cancelled"},
	"ready_to_ship": {"cancelled"},
}

// CustomerCancel cancels a pending customer order and releases reserved stock.
func (h Handler) CustomerCancel(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	h.transitionOrder(w, req, id, user.ID, "cancelled", customerScope, map[string][]string{
		"pending": {"cancelled"},
	})
}

// SellerUpdateStatus transitions a seller-owned order along fulfillment preparation.
func (h Handler) SellerUpdateStatus(w http.ResponseWriter, req *http.Request) {
	h.handleStatusUpdate(w, req, sellerScope, sellerAllowedTransitions)
}

// AdminUpdateStatus transitions any order status and logs an admin audit entry.
func (h Handler) AdminUpdateStatus(w http.ResponseWriter, req *http.Request) {
	h.handleStatusUpdate(w, req, adminScope, adminAllowedTransitions)
}

func (h Handler) handleStatusUpdate(w http.ResponseWriter, req *http.Request, s scope, allowed map[string][]string) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Status string `json:"status"`
		Reason string `json:"reason"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid status payload")
		return
	}
	target := strings.TrimSpace(input.Status)
	if target == "" || len(target) > 40 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	h.transitionOrder(w, req, id, user.ID, target, s, allowed)
}

func (h Handler) transitionOrder(w http.ResponseWriter, req *http.Request, orderID, actorID, target string, s scope, allowed map[string][]string) {
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var currentStatus string
	err = tx.QueryRowContext(req.Context(), `SELECT o.status
		FROM commerce.orders o JOIN commerce.order_groups g ON g.id=o.order_group_id
		WHERE o.id=$2::uuid AND o.deleted_at IS NULL`+ownerClause(s)+` FOR UPDATE OF o`,
		actorID, orderID).Scan(&currentStatus)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if !canTransition(allowed, currentStatus, target) {
		httpx.Error(w, 409, "order status transition is not allowed")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.orders SET status=$1,updated_at=now() WHERE id=$2::uuid`,
		target, orderID); err != nil {
		unavailable(w)
		return
	}
	if target == "cancelled" {
		if err := releaseOrderStock(req.Context(), tx, orderID); err != nil {
			unavailable(w)
			return
		}
	}
	opKey := "status:" + orderID + ":" + currentStatus + "->" + target + ":" + actorID
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO commerce.order_events
		(order_id,event_type,from_status,to_status,source_type,source_id,operation_key,actor_id)
		VALUES($1::uuid,'status_changed',$2,$3,$4,$5,$6,$7::uuid)
		ON CONFLICT (operation_key) DO NOTHING`,
		orderID, currentStatus, target, scopeName(s), actorID, opKey, actorID); err != nil {
		unavailable(w)
		return
	}
	if s == adminScope {
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO audit_logs
			(actor_id,action,entity_type,entity_id,metadata)
			VALUES($1::uuid,'order.status_changed','order',$2,jsonb_build_object('from',$3,'to',$4))`,
			actorID, orderID, currentStatus, target); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data":    map[string]any{"order_id": orderID, "from": currentStatus, "status": target},
	})
}

func releaseOrderStock(ctx context.Context, tx *sql.Tx, orderID string) error {
	rows, err := tx.QueryContext(ctx, `SELECT sr.id::text,sr.variant_id::text,sr.quantity
		FROM catalog.stock_reservations sr
		JOIN commerce.order_items oi ON oi.id=sr.order_item_id
		WHERE oi.order_id=$1::uuid AND sr.status='reserved'
		ORDER BY sr.variant_id FOR UPDATE OF sr`, orderID)
	if err != nil {
		return err
	}
	type resItem struct {
		id, variantID string
		qty           int64
	}
	var items []resItem
	for rows.Next() {
		var r resItem
		if err := rows.Scan(&r.id, &r.variantID, &r.qty); err != nil {
			rows.Close()
			return err
		}
		items = append(items, r)
	}
	rows.Close()
	if rows.Err() != nil {
		return rows.Err()
	}
	for _, r := range items {
		if _, err := tx.ExecContext(ctx, `UPDATE catalog.inventory_balances
			SET reserved=GREATEST(reserved-$1,0), updated_at=now() WHERE variant_id=$2::uuid`,
			r.qty, r.variantID); err != nil {
			return err
		}
		if _, err := tx.ExecContext(ctx, `UPDATE catalog.stock_reservations
			SET status='released', updated_at=now() WHERE id=$1::uuid`, r.id); err != nil {
			return err
		}
	}
	return nil
}

func canTransition(allowed map[string][]string, from, to string) bool {
	for _, candidate := range allowed[from] {
		if candidate == to {
			return true
		}
	}
	return false
}

func scopeName(s scope) string {
	switch s {
	case customerScope:
		return "customer"
	case sellerScope:
		return "seller"
	default:
		return "admin"
	}
}

// CustomerInvoice, SellerInvoice, AdminInvoice return canonical invoice payloads.
func (h Handler) CustomerInvoice(w http.ResponseWriter, req *http.Request) {
	h.invoice(w, req, customerScope)
}
func (h Handler) SellerInvoice(w http.ResponseWriter, req *http.Request) {
	h.invoice(w, req, sellerScope)
}
func (h Handler) AdminInvoice(w http.ResponseWriter, req *http.Request) {
	h.invoice(w, req, adminScope)
}

func (h Handler) invoice(w http.ResponseWriter, req *http.Request, s scope) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var o OrderDetail
	var shop, note, shopName sql.NullString
	var originalTotal, priceAdj int64
	err := h.DB.QueryRowContext(req.Context(), `SELECT o.id::text,o.order_number,o.order_group_id::text,o.shop_id::text,
		sh.name,o.status,o.fulfillment_status,o.order_channel,o.currency,o.total_minor,
		COALESCE(o.original_total_minor,o.total_minor),o.price_adjustment_minor,o.placed_at,
		o.subtotal_minor,o.discount_minor,o.shipping_minor,o.tax_minor,o.shipping_address_snapshot,o.customer_note
		FROM commerce.orders o
		JOIN commerce.order_groups g ON g.id=o.order_group_id
		LEFT JOIN sellers.shops sh ON sh.id=o.shop_id
		WHERE o.id=$2::uuid AND o.deleted_at IS NULL`+ownerClause(s), user.ID, id).
		Scan(&o.ID, &o.OrderNumber, &o.OrderGroupID, &shop, &shopName, &o.Status, &o.FulfillmentStatus, &o.Channel, &o.Currency,
			&o.TotalMinor, &originalTotal, &priceAdj, &o.PlacedAt, &o.SubtotalMinor, &o.DiscountMinor, &o.ShippingMinor, &o.TaxMinor, &o.ShippingAddress, &note)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if shop.Valid {
		o.ShopID = &shop.String
	}
	if note.Valid {
		o.CustomerNote = &note.String
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,product_id::text,variant_id::text,sku_snapshot,name_snapshot,quantity,
		unit_price_minor,discount_minor,tax_minor,line_total_minor,currency FROM commerce.order_items WHERE order_id=$1::uuid ORDER BY id`, id)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	o.Items = []Item{}
	for rows.Next() {
		var item Item
		var product, variant, sku sql.NullString
		if err := rows.Scan(&item.ID, &product, &variant, &sku, &item.Name, &item.Quantity, &item.UnitPriceMinor, &item.DiscountMinor, &item.TaxMinor, &item.LineTotalMinor, &item.Currency); err != nil {
			unavailable(w)
			return
		}
		if product.Valid {
			item.ProductID = &product.String
		}
		if variant.Valid {
			item.VariantID = &variant.String
		}
		if sku.Valid {
			item.SKU = &sku.String
		}
		o.Items = append(o.Items, item)
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"invoice_number":        "INV-" + o.OrderNumber,
			"shop_name":             shopName.String,
			"original_total_minor":  originalTotal,
			"price_adjustment_minor": priceAdj,
			"order":                 o,
		},
	})
}
