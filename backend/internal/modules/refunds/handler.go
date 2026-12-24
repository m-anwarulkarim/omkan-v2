package refunds

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

func (h Handler) Reasons(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,label FROM refunds.reasons WHERE is_active ORDER BY label`)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type reason struct {
		ID    string `json:"id"`
		Code  string `json:"code"`
		Label string `json:"label"`
	}
	items := []reason{}
	for rows.Next() {
		var r reason
		if err := rows.Scan(&r.ID, &r.Code, &r.Label); err != nil {
			unavailable(w)
			return
		}
		items = append(items, r)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) CustomerCreate(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		OrderItemID string  `json:"order_item_id"`
		ReasonID    *string `json:"reason_id"`
		Quantity    int     `json:"quantity"`
		Notes       string  `json:"notes"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.OrderItemID) || input.Quantity < 1 {
		httpx.Error(w, 400, "invalid refund request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var maxQty int
	var lineTotal int64
	var currency string
	err = tx.QueryRowContext(req.Context(), `SELECT oi.quantity,oi.line_total_minor,oi.currency
		FROM commerce.order_items oi
		JOIN commerce.orders o ON o.id=oi.order_id
		JOIN commerce.order_groups g ON g.id=o.order_group_id
		WHERE oi.id=$1::uuid AND g.customer_id=$2::uuid AND o.fulfillment_status='delivered'
		FOR SHARE OF oi`, input.OrderItemID, user.ID).Scan(&maxQty, &lineTotal, &currency)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "delivered order item not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if input.Quantity > maxQty {
		httpx.Error(w, 422, "refund quantity exceeds purchased quantity")
		return
	}
	requestedMinor := (lineTotal * int64(input.Quantity)) / int64(maxQty)
	var reqID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO refunds.requests
		(order_item_id,requester_id,reason_id,quantity,requested_minor,currency,notes)
		VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7) RETURNING id::text`,
		input.OrderItemID, user.ID, input.ReasonID, input.Quantity, requestedMinor, currency, strings.TrimSpace(input.Notes)).Scan(&reqID)
	if err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO refunds.events
		(request_id,event_type,operation_key,actor_id) VALUES($1::uuid,'requested',$2,$3::uuid)`,
		reqID, "refund:requested:"+reqID, user.ID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": reqID, "requested_minor": requestedMinor, "status": "requested"}})
}

func (h Handler) CustomerList(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	h.list(w, req, `WHERE r.requester_id=$1::uuid`, user.ID)
}

func (h Handler) SellerList(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	h.list(w, req, `WHERE EXISTS (SELECT 1 FROM commerce.order_items oi
		JOIN commerce.orders o ON o.id=oi.order_id
		JOIN sellers.shops sh ON sh.id=o.shop_id
		JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE oi.id=r.order_item_id AND sp.user_id=$1::uuid)`, user.ID)
}

func (h Handler) AdminList(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	h.list(w, req, `WHERE $1::uuid IS NOT NULL`, user.ID)
}

func (h Handler) list(w http.ResponseWriter, req *http.Request, where string, actorID string) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT r.id::text,r.order_item_id::text,r.quantity,r.requested_minor,r.currency,r.status,r.requested_at
		FROM refunds.requests r `+where+` ORDER BY r.requested_at DESC LIMIT 100`, actorID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID             string    `json:"id"`
		OrderItemID    string    `json:"order_item_id"`
		Quantity       int       `json:"quantity"`
		RequestedMinor int64     `json:"requested_minor"`
		Currency       string    `json:"currency"`
		Status         string    `json:"status"`
		RequestedAt    time.Time `json:"requested_at"`
	}
	items := []item{}
	for rows.Next() {
		var it item
		if err := rows.Scan(&it.ID, &it.OrderItemID, &it.Quantity, &it.RequestedMinor, &it.Currency, &it.Status, &it.RequestedAt); err != nil {
			unavailable(w)
			return
		}
		items = append(items, it)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

// AdminDecide approves (crediting customer wallet atomically) or rejects a refund request.
func (h Handler) AdminDecide(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid refund id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Decision string `json:"decision"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Decision != "approved" && input.Decision != "rejected") {
		httpx.Error(w, 400, "decision must be approved or rejected")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var requesterID, currency, status string
	var amountMinor int64
	err = tx.QueryRowContext(req.Context(), `SELECT requester_id::text,requested_minor,currency,status
		FROM refunds.requests WHERE id=$1::uuid FOR UPDATE`, id).Scan(&requesterID, &amountMinor, &currency, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "refund request not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if status != "requested" && status != "seller_approved" {
		httpx.Error(w, 409, "refund request already decided")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE refunds.requests
		SET status=$1, decided_at=now(), decided_by=$2::uuid WHERE id=$3::uuid`, input.Decision, user.ID, id); err != nil {
		unavailable(w)
		return
	}
	if input.Decision == "approved" && amountMinor > 0 {
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO loyalty.wallet_entries
			(user_id,currency,delta_minor,reason,source_domain,source_id,operation_key)
			VALUES($1::uuid,$2,$3,'refund_approved','refunds',$4,$5)
			ON CONFLICT (operation_key) DO NOTHING`,
			requesterID, currency, amountMinor, id, "refund_wallet:"+id); err != nil {
			unavailable(w)
			return
		}
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO payments.refund_transfers
			(refund_request_id,amount_minor,currency,provider,status,completed_at)
			VALUES($1::uuid,$2,$3,'wallet','completed',now())
			ON CONFLICT (refund_request_id) DO NOTHING`, id, amountMinor, currency); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id, "status": input.Decision}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "refunds unavailable") }
