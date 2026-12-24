package admin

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

type SellersHandler struct{ DB *sql.DB }

func (h SellersHandler) SetStatus(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid seller id")
		return
	}
	actor, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Status string `json:"status"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Status != "approved" && input.Status != "suspended") {
		httpx.Error(w, 400, "status must be approved or suspended")
		return
	}
	previous := "approved"
	if input.Status == "approved" {
		previous = "suspended"
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var sellerUserID string
	err = tx.QueryRowContext(req.Context(), `UPDATE sellers.profiles SET verification_status=$1,updated_at=now()
        WHERE id=$2::uuid AND verification_status=$3 RETURNING user_id::text`, input.Status, id, previous).Scan(&sellerUserID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "seller missing or status changed")
		return
	}
	if err != nil {
		moderationUnavailable(w)
		return
	}
	shopStatus := "active"
	previousShopStatus := "suspended"
	if input.Status == "suspended" {
		shopStatus = "suspended"
		previousShopStatus = "active"
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE sellers.shops SET status=$1,updated_at=now()
        WHERE seller_id=$2::uuid AND status=$3`, shopStatus, id, previousShopStatus); err != nil {
		moderationUnavailable(w)
		return
	}
	if input.Status == "suspended" {
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET token_version=token_version+1 WHERE id=$1::uuid`, sellerUserID); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
            WHERE user_id=$1::uuid AND revoked_at IS NULL`, sellerUserID); err != nil {
			moderationUnavailable(w)
			return
		}
	}
	meta, _ := json.Marshal(map[string]string{"from": previous, "to": input.Status})
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
        VALUES($1::uuid,'seller.status_changed','seller',$2,$3::jsonb)`, actor.ID, id, meta); err != nil {
		moderationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		moderationUnavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": input.Status}})
}
