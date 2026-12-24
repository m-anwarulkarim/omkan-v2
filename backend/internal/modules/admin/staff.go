package admin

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

type StaffHandler struct{ DB *sql.DB }

func (h StaffHandler) List(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM identity.staff_profiles`).Scan(&total); err != nil {
		moderationUnavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT u.id::text,u.name,COALESCE(u.email,''),u.status,
        COALESCE(s.department,''),COALESCE(s.job_title,''),s.disabled_at IS NULL
        FROM identity.staff_profiles s JOIN identity.users u ON u.id=s.user_id
        ORDER BY u.created_at DESC,u.id DESC LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer rows.Close()
	type staff struct {
		ID         string `json:"id"`
		Name       string `json:"name"`
		Email      string `json:"email"`
		Status     string `json:"status"`
		Department string `json:"department"`
		JobTitle   string `json:"job_title"`
		Enabled    bool   `json:"enabled"`
	}
	items := []staff{}
	for rows.Next() {
		var item staff
		if err := rows.Scan(&item.ID, &item.Name, &item.Email, &item.Status, &item.Department, &item.JobTitle, &item.Enabled); err != nil {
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

func (h StaffHandler) Grant(w http.ResponseWriter, req *http.Request)  { h.change(w, req, true) }
func (h StaffHandler) Revoke(w http.ResponseWriter, req *http.Request) { h.change(w, req, false) }

func (h StaffHandler) change(w http.ResponseWriter, req *http.Request, grant bool) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid user id")
		return
	}
	actor, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	if strings.EqualFold(actor.ID, id) {
		httpx.Error(w, 409, "cannot change own staff access")
		return
	}
	var input struct {
		Department string `json:"department"`
		JobTitle   string `json:"job_title"`
	}
	if grant {
		req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
		dec := json.NewDecoder(req.Body)
		dec.DisallowUnknownFields()
		if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
			httpx.Error(w, 400, "invalid staff details")
			return
		}
		input.Department = strings.TrimSpace(input.Department)
		input.JobTitle = strings.TrimSpace(input.JobTitle)
		if len(input.Department) > 100 || len(input.JobTitle) > 100 {
			httpx.Error(w, 400, "staff details too long")
			return
		}
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var emailVerified bool
	err = tx.QueryRowContext(req.Context(), `SELECT email_verified_at IS NOT NULL FROM identity.users u
        WHERE u.id=$1::uuid AND u.status='active' AND u.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM identity.user_roles ur JOIN identity.roles r ON r.id=ur.role_id
            WHERE ur.user_id=u.id AND r.code='super_admin') FOR UPDATE`, id).Scan(&emailVerified)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "eligible account not found")
		return
	}
	if err != nil {
		moderationUnavailable(w)
		return
	}
	if grant && !emailVerified {
		httpx.Error(w, 409, "email verification required")
		return
	}
	if !grant {
		var enabled bool
		if err := tx.QueryRowContext(req.Context(), `SELECT EXISTS(
            SELECT 1 FROM identity.staff_profiles WHERE user_id=$1::uuid AND disabled_at IS NULL)`, id).Scan(&enabled); err != nil {
			moderationUnavailable(w)
			return
		}
		if !enabled {
			httpx.Error(w, 409, "staff access is not active")
			return
		}
	}
	if grant {
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.staff_profiles(user_id,department,job_title,disabled_at)
            VALUES($1::uuid,$2,$3,NULL) ON CONFLICT(user_id) DO UPDATE
            SET department=EXCLUDED.department,job_title=EXCLUDED.job_title,disabled_at=NULL`, id, input.Department, input.JobTitle); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.user_roles(user_id,role_id,granted_by)
            SELECT $1::uuid,id,$2::uuid FROM identity.roles WHERE code='admin'
            ON CONFLICT(user_id,role_id) DO NOTHING`, id, actor.ID); err != nil {
			moderationUnavailable(w)
			return
		}
	} else {
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.staff_profiles SET disabled_at=now() WHERE user_id=$1::uuid`, id); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `DELETE FROM identity.user_roles USING identity.roles r
            WHERE identity.user_roles.role_id=r.id AND identity.user_roles.user_id=$1::uuid AND r.code='admin'`, id); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET token_version=token_version+1 WHERE id=$1::uuid`, id); err != nil {
			moderationUnavailable(w)
			return
		}
		if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
            WHERE user_id=$1::uuid AND revoked_at IS NULL`, id); err != nil {
			moderationUnavailable(w)
			return
		}
	}
	action := "staff.revoked"
	if grant {
		action = "staff.granted"
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id)
        VALUES($1::uuid,$2,'user',$3)`, actor.ID, action, id); err != nil {
		moderationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		moderationUnavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"user_id": id, "enabled": grant}})
}
