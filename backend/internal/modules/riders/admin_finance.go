package riders

import (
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

// AdminDecideCancelRequest approves (unassigns job) or rejects a rider's cancellation request.
func (h Handler) AdminDecideCancelRequest(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid cancel request id")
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
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	defer tx.Rollback()

	var jobID, status string
	err = tx.QueryRowContext(req.Context(), `SELECT job_id::text,status FROM riders.cancel_requests WHERE id=$1::uuid FOR UPDATE`, id).
		Scan(&jobID, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "cancel request not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if status != "requested" {
		httpx.Error(w, 409, "cancel request already decided")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE riders.cancel_requests
		SET status=$1, reviewed_by=$2::uuid, reviewed_at=now() WHERE id=$3::uuid`, input.Decision, user.ID, id); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if input.Decision == "approved" {
		if _, err := tx.ExecContext(req.Context(), `UPDATE riders.jobs
			SET rider_id=NULL, status='unassigned', assigned_at=NULL WHERE id=$1::uuid`, jobID); err != nil {
			httpx.Error(w, 503, "riders unavailable")
			return
		}
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO riders.job_events(job_id,event_type,operation_key,actor_id)
			VALUES($1::uuid,'cancel_approved',$2,$3::uuid) ON CONFLICT (operation_key) DO NOTHING`,
			jobID, "cancel_approved:"+id, user.ID); err != nil {
			httpx.Error(w, 503, "riders unavailable")
			return
		}
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id, "status": input.Decision}})
}

// AdminSettleCOD marks a rider's collected COD cash-in-hand entry as settled.
func (h Handler) AdminSettleCOD(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid collection id")
		return
	}
	res, err := h.DB.ExecContext(req.Context(), `UPDATE riders.cod_collections SET settled_at=now() WHERE id=$1::uuid AND settled_at IS NULL`, id)
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		httpx.Error(w, 404, "unsettled collection not found")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id, "settled": true}})
}

// RequestPayout lets an active rider request a payout against available earned balance.
func (h Handler) RequestPayout(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		AmountMinor int64  `json:"amount_minor"`
		Currency    string `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.AmountMinor <= 0 || len(input.Currency) != 3 {
		httpx.Error(w, 400, "invalid payout request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	defer tx.Rollback()

	var riderID string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM riders.profiles WHERE user_id=$1::uuid AND status='active' FOR UPDATE`, user.ID).Scan(&riderID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 403, "active rider profile required")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	cur := strings.ToUpper(input.Currency)
	var earned, requested int64
	_ = tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM riders.earnings WHERE rider_id=$1::uuid AND currency=$2`, riderID, cur).Scan(&earned)
	_ = tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM riders.payout_requests WHERE rider_id=$1::uuid AND currency=$2 AND status IN ('requested','approved','paid')`, riderID, cur).Scan(&requested)
	if earned-requested < input.AmountMinor {
		httpx.Error(w, 409, "insufficient available rider earnings")
		return
	}
	var reqID string
	if err := tx.QueryRowContext(req.Context(), `INSERT INTO riders.payout_requests(rider_id,amount_minor,currency)
		VALUES($1::uuid,$2,$3) RETURNING id::text`, riderID, input.AmountMinor, cur).Scan(&reqID); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "riders unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": reqID, "status": "requested"}})
}
