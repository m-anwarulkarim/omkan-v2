package notifications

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

type Handler struct {
	DB *sql.DB
}

func (h Handler) List(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(),
		`SELECT id::text, title, body, payload, created_at, read_at IS NOT NULL AS is_read
		 FROM notifications.messages
		 WHERE recipient_id=$1::uuid
		 ORDER BY created_at DESC LIMIT 50`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	defer rows.Close()
	type item struct {
		ID        string          `json:"id"`
		Title     *string         `json:"title"`
		Body      string          `json:"body"`
		Payload   json.RawMessage `json:"payload"`
		CreatedAt string          `json:"created_at"`
		IsRead    bool            `json:"is_read"`
	}
	items := []item{}
	for rows.Next() {
		var n item
		if err := rows.Scan(&n.ID, &n.Title, &n.Body, &n.Payload, &n.CreatedAt, &n.IsRead); err != nil {
			httpx.Error(w, 503, "notifications unavailable")
			return
		}
		items = append(items, n)
	}
	var unread int64
	_ = h.DB.QueryRowContext(req.Context(),
		`SELECT count(*) FROM notifications.messages WHERE recipient_id=$1::uuid AND read_at IS NULL`, user.ID).Scan(&unread)

	httpx.Write(w, 200, map[string]any{"success": true, "data": items, "unread_count": unread})
}

func (h Handler) MarkRead(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid notification id")
		return
	}
	res, err := h.DB.ExecContext(req.Context(),
		`UPDATE notifications.messages SET read_at=now() WHERE id=$1::uuid AND recipient_id=$2::uuid AND read_at IS NULL`,
		id, user.ID)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		httpx.Error(w, 404, "notification not found or already read")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}

func (h Handler) MarkAllRead(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, err := h.DB.ExecContext(req.Context(),
		`UPDATE notifications.messages SET read_at=now() WHERE recipient_id=$1::uuid AND read_at IS NULL`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}

func (h Handler) UnreadCount(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var count int64
	err := h.DB.QueryRowContext(req.Context(),
		`SELECT count(*) FROM notifications.messages WHERE recipient_id=$1::uuid AND read_at IS NULL`, user.ID).Scan(&count)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": count})
}

func (h Handler) AdminBroadcast(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Title         string `json:"title"`
		Body          string `json:"body"`
		RecipientRole string `json:"recipient_role"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.Body == "" {
		httpx.Error(w, 400, "invalid broadcast payload")
		return
	}
	role := input.RecipientRole
	if role == "" {
		role = "customer"
	}
	validRoles := map[string]bool{"customer": true, "seller": true, "rider": true, "admin": true}
	if !validRoles[role] {
		httpx.Error(w, 400, "invalid recipient role")
		return
	}
	res, err := h.DB.ExecContext(req.Context(),
		`INSERT INTO notifications.messages (recipient_id, title, body, payload)
		 SELECT u.id, $1, $2, '{}'::jsonb
		 FROM identity.users u
		 WHERE u.role=$3 AND u.is_banned=false`,
		input.Title, input.Body, role)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	count, _ := res.RowsAffected()
	_, _ = h.DB.ExecContext(req.Context(),
		`INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
		 VALUES($1::uuid,'notification.broadcast','notification','broadcast',jsonb_build_object('role',$2,'count',$3))`,
		user.ID, role, count)
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"recipients": count}})
}

func (h Handler) AdminListTypes(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(),
		`SELECT id::text, code, default_channel, is_enabled FROM notifications.types ORDER BY code`)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	defer rows.Close()
	type ntype struct {
		ID             string `json:"id"`
		Code           string `json:"code"`
		DefaultChannel string `json:"default_channel"`
		IsEnabled      bool   `json:"is_enabled"`
	}
	items := []ntype{}
	for rows.Next() {
		var t ntype
		if err := rows.Scan(&t.ID, &t.Code, &t.DefaultChannel, &t.IsEnabled); err != nil {
			httpx.Error(w, 503, "notifications unavailable")
			return
		}
		items = append(items, t)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) AdminToggleType(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid type id")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 1<<10)
	var input struct {
		IsEnabled bool `json:"is_enabled"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid toggle payload")
		return
	}
	res, err := h.DB.ExecContext(req.Context(),
		`UPDATE notifications.types SET is_enabled=$1 WHERE id=$2::uuid`, input.IsEnabled, id)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		httpx.Error(w, 404, "notification type not found")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}

func (h Handler) AdminListTemplates(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(),
		`SELECT t.id::text, nt.code AS type_code, t.channel, t.language_code, t.subject, t.body, t.is_active
		 FROM notifications.templates t
		 JOIN notifications.types nt ON nt.id=t.type_id
		 ORDER BY nt.code, t.channel`)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	defer rows.Close()
	type tmpl struct {
		ID           string  `json:"id"`
		TypeCode     string  `json:"type_code"`
		Channel      string  `json:"channel"`
		LanguageCode *string `json:"language_code"`
		Subject      *string `json:"subject"`
		Body         string  `json:"body"`
		IsActive     bool    `json:"is_active"`
	}
	items := []tmpl{}
	for rows.Next() {
		var t tmpl
		if err := rows.Scan(&t.ID, &t.TypeCode, &t.Channel, &t.LanguageCode, &t.Subject, &t.Body, &t.IsActive); err != nil {
			httpx.Error(w, 503, "notifications unavailable")
			return
		}
		items = append(items, t)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) AdminUpdateTemplate(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid template id")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Subject  *string `json:"subject"`
		Body     string  `json:"body"`
		IsActive *bool   `json:"is_active"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.Body == "" {
		httpx.Error(w, 400, "invalid template payload")
		return
	}
	var existingID string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text FROM notifications.templates WHERE id=$1::uuid`, id).Scan(&existingID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "template not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	isActive := true
	if input.IsActive != nil {
		isActive = *input.IsActive
	}
	_, err = h.DB.ExecContext(req.Context(),
		`UPDATE notifications.templates SET subject=$1, body=$2, is_active=$3 WHERE id=$4::uuid`,
		input.Subject, input.Body, isActive, id)
	if err != nil {
		httpx.Error(w, 503, "notifications unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}
