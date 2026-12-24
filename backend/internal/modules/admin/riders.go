package admin

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type RidersHandler struct{ DB *sql.DB }

type RiderAccount struct {
	ID          string    `json:"id"`
	UserID      string    `json:"user_id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	Status      string    `json:"status"`
	VehicleType string    `json:"vehicle_type"`
	CreatedAt   time.Time `json:"created_at"`
}

func (h RidersHandler) List(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	status := req.URL.Query().Get("status")
	if len(status) > 30 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM riders.profiles WHERE ($1::text='' OR status=$1)`, status).Scan(&total); err != nil {
		moderationUnavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT r.id::text,u.id::text,u.name,COALESCE(u.email,''),r.status,
        COALESCE(r.vehicle_type,''),r.created_at FROM riders.profiles r JOIN identity.users u ON u.id=r.user_id
        WHERE ($1::text='' OR r.status=$1) ORDER BY r.created_at DESC,r.id DESC LIMIT $2 OFFSET $3`, status, page.Limit, page.Offset)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer rows.Close()
	items := []RiderAccount{}
	for rows.Next() {
		var item RiderAccount
		if err := rows.Scan(&item.ID, &item.UserID, &item.Name, &item.Email, &item.Status, &item.VehicleType, &item.CreatedAt); err != nil {
			moderationUnavailable(w)
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		moderationUnavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h RidersHandler) Decide(w http.ResponseWriter, req *http.Request) {
	h.change(w, req, true)
}

func (h RidersHandler) SetStatus(w http.ResponseWriter, req *http.Request) {
	h.change(w, req, false)
}

func (h RidersHandler) change(w http.ResponseWriter, req *http.Request, application bool) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid rider id")
		return
	}
	actor, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Decision string `json:"decision"`
		Status   string `json:"status"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid request")
		return
	}
	var next, previous string
	if application {
		previous = "pending"
		switch input.Decision {
		case "approve":
			next = "active"
		case "reject":
			next = "rejected"
		default:
			httpx.Error(w, 400, "decision must be approve or reject")
			return
		}
	} else {
		switch input.Status {
		case "active":
			previous = "suspended"
			next = "active"
		case "suspended":
			previous = "active"
			next = "suspended"
		default:
			httpx.Error(w, 400, "status must be active or suspended")
			return
		}
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var riderUserID string
	err = tx.QueryRowContext(req.Context(), `UPDATE riders.profiles
        SET status=$1,verified_at=CASE WHEN $1='active' THEN COALESCE(verified_at,now()) ELSE verified_at END
        WHERE id=$2::uuid AND status=$3 RETURNING user_id::text`, next, id, previous).Scan(&riderUserID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "rider missing or status changed")
		return
	}
	if err != nil {
		moderationUnavailable(w)
		return
	}
	if application && next == "active" {
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.user_roles(user_id,role_id,granted_by)
            SELECT $1::uuid,id,$2::uuid FROM identity.roles WHERE code='rider'
            ON CONFLICT(user_id,role_id) DO NOTHING`, riderUserID, actor.ID); err != nil {
			moderationUnavailable(w)
			return
		}
	}
	if next == "suspended" {
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET token_version=token_version+1 WHERE id=$1::uuid`, riderUserID); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
            WHERE user_id=$1::uuid AND revoked_at IS NULL`, riderUserID); err != nil {
			moderationUnavailable(w)
			return
		}
	}
	meta, _ := json.Marshal(map[string]string{"from": previous, "to": next})
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
        VALUES($1::uuid,'rider.status_changed','rider',$2,$3::jsonb)`, actor.ID, id, meta); err != nil {
		moderationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		moderationUnavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": next}})
}
