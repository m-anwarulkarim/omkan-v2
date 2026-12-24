package admin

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

type UsersHandler struct{ DB *sql.DB }

type Account struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Phone     string    `json:"phone"`
	Status    string    `json:"status"`
	Roles     []string  `json:"roles"`
	CreatedAt time.Time `json:"created_at"`
}

func (h UsersHandler) List(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	status := strings.TrimSpace(req.URL.Query().Get("status"))
	if len(status) > 20 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	search := httpx.SearchTerm(req.URL.Query().Get("q"))
	filter := ` FROM identity.users u WHERE u.deleted_at IS NULL AND ($1::text='' OR u.status=$1)
        AND ($2::text='' OR u.name ILIKE '%'||$2||'%' ESCAPE '\' OR u.email ILIKE '%'||$2||'%' ESCAPE '\')`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, status, search).Scan(&total); err != nil {
		moderationUnavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT u.id::text,u.name,COALESCE(u.email,''),COALESCE(u.phone,''),u.status,u.created_at,
        COALESCE(array_agg(r.code ORDER BY r.code) FILTER (WHERE r.code IS NOT NULL),'{}'::text[])
        FROM identity.users u LEFT JOIN identity.user_roles ur ON ur.user_id=u.id
        LEFT JOIN identity.roles r ON r.id=ur.role_id
        WHERE u.deleted_at IS NULL AND ($1::text='' OR u.status=$1)
        AND ($2::text='' OR u.name ILIKE '%'||$2||'%' ESCAPE '\' OR u.email ILIKE '%'||$2||'%' ESCAPE '\')
        GROUP BY u.id ORDER BY u.created_at DESC,u.id DESC LIMIT $3 OFFSET $4`, status, search, page.Limit, page.Offset)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer rows.Close()
	items := []Account{}
	for rows.Next() {
		var item Account
		if err := rows.Scan(&item.ID, &item.Name, &item.Email, &item.Phone, &item.Status, &item.CreatedAt, &item.Roles); err != nil {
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

// SetStatus is intentionally registered only under the super_admin guard.
func (h UsersHandler) SetStatus(w http.ResponseWriter, req *http.Request) {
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
		httpx.Error(w, 409, "cannot change own status")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Status string `json:"status"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Status != "active" && input.Status != "suspended") {
		httpx.Error(w, 400, "status must be active or suspended")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var previous string
	err = tx.QueryRowContext(req.Context(), `SELECT u.status FROM identity.users u WHERE u.id=$1::uuid AND u.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM identity.user_roles ur JOIN identity.roles r ON r.id=ur.role_id
            WHERE ur.user_id=u.id AND r.code='super_admin') FOR UPDATE`, id).Scan(&previous)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "user not found or protected")
		return
	}
	if err != nil {
		moderationUnavailable(w)
		return
	}
	if previous == input.Status {
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": previous}})
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET status=$1,token_version=token_version+1,updated_at=now() WHERE id=$2::uuid`, input.Status, id); err != nil {
		moderationUnavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE user_id=$1::uuid AND revoked_at IS NULL`, id); err != nil {
		moderationUnavailable(w)
		return
	}
	metadata, _ := json.Marshal(map[string]string{"from": previous, "to": input.Status})
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
        VALUES($1::uuid,'account.status_changed','user',$2,$3::jsonb)`, actor.ID, id, metadata); err != nil {
		moderationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		moderationUnavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": input.Status}})
}
