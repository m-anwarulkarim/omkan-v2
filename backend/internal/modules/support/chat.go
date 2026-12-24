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

func (h Handler) ListConversations(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,subject,created_at
		FROM support.conversations WHERE customer_id=$1::uuid ORDER BY created_at DESC LIMIT 50`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	defer rows.Close()
	type conv struct {
		ID        string    `json:"id"`
		Subject   *string   `json:"subject"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []conv{}
	for rows.Next() {
		var c conv
		if rows.Scan(&c.ID, &c.Subject, &c.CreatedAt) == nil {
			items = append(items, c)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) StartConversation(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		ShopID  string `json:"shop_id"`
		Subject string `json:"subject"`
		Body    string `json:"body"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		!httpx.ValidUUID(input.ShopID) || len(strings.TrimSpace(input.Body)) < 1 {
		httpx.Error(w, 400, "shop_id and body are required")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	defer tx.Rollback()
	var convID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO support.conversations(customer_id,shop_id,subject)
		VALUES($1::uuid,$2::uuid,$3) RETURNING id::text`,
		user.ID, input.ShopID, strings.TrimSpace(input.Subject)).Scan(&convID)
	if err != nil {
		httpx.Error(w, 404, "shop not found")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO support.messages(conversation_id,sender_id,body)
		VALUES($1::uuid,$2::uuid,$3)`, convID, user.ID, strings.TrimSpace(input.Body)); err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": convID}})
}

func (h Handler) SendMessage(w http.ResponseWriter, req *http.Request) {
	convID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(convID) {
		httpx.Error(w, 400, "invalid conversation id")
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
		httpx.Error(w, 400, "message body is required")
		return
	}
	var allowed string
	err := h.DB.QueryRowContext(req.Context(), `SELECT c.id::text FROM support.conversations c
		LEFT JOIN sellers.shops sh ON sh.id=c.shop_id
		LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE c.id=$1::uuid AND (c.customer_id=$2::uuid OR sp.user_id=$2::uuid)`, convID, user.ID).Scan(&allowed)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "conversation not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO support.messages(conversation_id,sender_id,body)
		VALUES($1::uuid,$2::uuid,$3)`, convID, user.ID, strings.TrimSpace(input.Body)); err != nil {
		httpx.Error(w, 503, "chat unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true})
}
