package support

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

func (h Handler) ListTickets(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,subject,status,created_at
		FROM support.tickets WHERE user_id=$1::uuid ORDER BY created_at DESC LIMIT 50`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	defer rows.Close()
	type ticket struct {
		ID        string    `json:"id"`
		Code      string    `json:"code"`
		Subject   string    `json:"subject"`
		Status    string    `json:"status"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []ticket{}
	for rows.Next() {
		var t ticket
		if rows.Scan(&t.ID, &t.Code, &t.Subject, &t.Status, &t.CreatedAt) == nil {
			items = append(items, t)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) CreateTicket(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Subject string `json:"subject"`
		Body    string `json:"body"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		len(strings.TrimSpace(input.Subject)) < 3 || len(strings.TrimSpace(input.Body)) < 3 {
		httpx.Error(w, 400, "subject and body are required")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	defer tx.Rollback()
	var id, code string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO support.tickets(code,user_id,subject,status)
		VALUES('TKT-'||substr(replace(gen_random_uuid()::text,'-',''),1,10),$1::uuid,$2,'open')
		RETURNING id::text,code`, user.ID, strings.TrimSpace(input.Subject)).Scan(&id, &code)
	if err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO support.ticket_replies(ticket_id,sender_id,body)
		VALUES($1::uuid,$2::uuid,$3)`, id, user.ID, strings.TrimSpace(input.Body)); err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "code": code, "status": "open"}})
}

func (h Handler) ReplyTicket(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid ticket id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Body string `json:"body"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Body)) < 1 {
		httpx.Error(w, 400, "reply body is required")
		return
	}
	var exists string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text FROM support.tickets WHERE id=$1::uuid AND user_id=$2::uuid`, id, user.ID).Scan(&exists)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "ticket not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO support.ticket_replies(ticket_id,sender_id,body) VALUES($1::uuid,$2::uuid,$3)`,
		id, user.ID, strings.TrimSpace(input.Body)); err != nil {
		httpx.Error(w, 503, "support unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true})
}

func (h Handler) Notifications(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,COALESCE(title,''),body,(read_at IS NOT NULL) AS is_read,created_at
		FROM notifications.messages WHERE recipient_id=$1::uuid ORDER BY created_at DESC LIMIT 50`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	defer rows.Close()
	type item struct {
		ID        string    `json:"id"`
		Title     string    `json:"title"`
		Body      string    `json:"body"`
		IsRead    bool      `json:"is_read"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var it item
		if rows.Scan(&it.ID, &it.Title, &it.Body, &it.IsRead, &it.CreatedAt) == nil {
			items = append(items, it)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
