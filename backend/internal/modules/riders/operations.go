package riders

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
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/orders"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// Finance returns the authenticated rider's COD collections, earnings, and payout requests.
func (h Handler) Finance(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var riderID string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text FROM riders.profiles WHERE user_id=$1::uuid`, user.ID).Scan(&riderID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 403, "rider profile required")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	var codUnsettled, totalEarned int64
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM riders.cod_collections WHERE rider_id=$1::uuid AND settled_at IS NULL`, riderID).Scan(&codUnsettled)
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM riders.earnings WHERE rider_id=$1::uuid`, riderID).Scan(&totalEarned)
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"rider_id":             riderID,
			"cod_unsettled_minor":  codUnsettled,
			"total_earned_minor":   totalEarned,
		},
	})
}

// RequestCancel allows an assigned rider to request job cancellation for admin approval.
func (h Handler) RequestCancel(w http.ResponseWriter, req *http.Request) {
	jobID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(jobID) {
		httpx.Error(w, 400, "invalid job id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Reason string `json:"reason"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Reason)) < 3 {
		httpx.Error(w, 400, "cancel reason is required")
		return
	}
	var reqID string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO riders.cancel_requests(job_id,rider_id,reason)
		SELECT j.id,rp.id,$3
		FROM riders.jobs j JOIN riders.profiles rp ON rp.id=j.rider_id
		WHERE j.id=$1::uuid AND rp.user_id=$2::uuid AND j.status IN ('assigned','picked_up')
		RETURNING id::text`, jobID, user.ID, strings.TrimSpace(input.Reason)).Scan(&reqID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "cancellable rider job not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": reqID, "status": "pending"}})
}

// AdminAssignOrder assigns or reassigns a rider to an order inside one transaction.
func (h Handler) AdminAssignOrder(w http.ResponseWriter, req *http.Request) {
	orderID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(orderID) {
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
		RiderID string `json:"rider_id"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.RiderID) {
		httpx.Error(w, 400, "invalid rider_id")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	defer tx.Rollback()

	var riderStatus string
	err = tx.QueryRowContext(req.Context(), `SELECT status FROM riders.profiles WHERE id=$1::uuid FOR SHARE`, input.RiderID).Scan(&riderStatus)
	if errors.Is(err, sql.ErrNoRows) || riderStatus != "active" {
		httpx.Error(w, 409, "active rider not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	var jobID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO riders.jobs(order_id,rider_id,status,assigned_at)
		VALUES($1::uuid,$2::uuid,'assigned',now())
		ON CONFLICT (order_id) WHERE status NOT IN ('cancelled','failed','completed')
		DO UPDATE SET rider_id=EXCLUDED.rider_id, status='assigned', assigned_at=now()
		RETURNING id::text`, orderID, input.RiderID).Scan(&jobID)
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if err := orders.RecordRiderTransition(req.Context(), tx, orderID, jobID, user.ID, "assigned"); err != nil {
		httpx.Error(w, 409, "order cannot be assigned")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO riders.job_events(job_id,event_type,operation_key,actor_id)
		VALUES($1::uuid,'assigned',$2,$3::uuid) ON CONFLICT (operation_key) DO NOTHING`,
		jobID, "assign:"+jobID+":"+input.RiderID+":"+time.Now().UTC().Format(time.RFC3339Nano), user.ID); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"job_id": jobID, "rider_id": input.RiderID, "status": "assigned"}})
}
