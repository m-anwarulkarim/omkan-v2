package compat_v2

import (
	"net/http"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) CartSummary(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var count int
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(ci.quantity),0)
		FROM commerce.cart_items ci JOIN commerce.carts c ON c.id=ci.cart_id
		WHERE c.customer_id=$1::uuid`, user.ID).Scan(&count)
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"count": count}})
}

func (h Handler) CustomerOrders(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT o.id::text,o.order_number,o.status,o.currency,o.total_minor
		FROM commerce.orders o JOIN commerce.order_groups g ON g.id=o.order_group_id
		WHERE g.customer_id=$1::uuid AND o.deleted_at IS NULL ORDER BY o.placed_at DESC LIMIT 30`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "compat orders unavailable")
		return
	}
	defer rows.Close()
	type ord struct {
		ID          string `json:"id"`
		OrderNumber string `json:"code"`
		Status      string `json:"delivery_status"`
		Currency    string `json:"currency"`
		TotalMinor  int64  `json:"grand_total_minor"`
	}
	items := []ord{}
	for rows.Next() {
		var o ord
		if rows.Scan(&o.ID, &o.OrderNumber, &o.Status, &o.Currency, &o.TotalMinor) == nil {
			items = append(items, o)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) DeliveryBoyAssigned(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT j.id::text,o.order_number,j.status
		FROM riders.jobs j
		JOIN riders.profiles rp ON rp.id=j.rider_id
		JOIN commerce.orders o ON o.id=j.order_id
		WHERE rp.user_id=$1::uuid AND j.status IN ('assigned','picked_up','on_the_way')
		ORDER BY j.assigned_at DESC LIMIT 30`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "compat delivery jobs unavailable")
		return
	}
	defer rows.Close()
	type job struct {
		ID          string `json:"id"`
		OrderNumber string `json:"order_code"`
		Status      string `json:"status"`
	}
	items := []job{}
	for rows.Next() {
		var j job
		if rows.Scan(&j.ID, &j.OrderNumber, &j.Status) == nil {
			items = append(items, j)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
