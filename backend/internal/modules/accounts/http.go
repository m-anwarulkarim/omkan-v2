package accounts

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Profile struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Email         string   `json:"email"`
	Phone         string   `json:"phone"`
	Status        string   `json:"status"`
	Roles         []string `json:"roles"`
	EmailVerified bool     `json:"email_verified"`
	PhoneVerified bool     `json:"phone_verified"`
}

func (h Handler) Profile(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var p Profile
	var email, phone sql.NullString
	var emailVerified, phoneVerified sql.NullTime
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text,name,email,phone,status,email_verified_at,phone_verified_at
        FROM identity.users WHERE id=$1::uuid AND deleted_at IS NULL`, user.ID).
		Scan(&p.ID, &p.Name, &email, &phone, &p.Status, &emailVerified, &phoneVerified)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "account not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if email.Valid {
		p.Email = email.String
	}
	if phone.Valid {
		p.Phone = phone.String
	}
	p.Roles = user.Roles
	p.EmailVerified = emailVerified.Valid
	p.PhoneVerified = phoneVerified.Valid
	httpx.Write(w, 200, map[string]any{"success": true, "data": p})
}

func (h Handler) UpdateProfile(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Name  string `json:"name"`
		Phone string `json:"phone"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid profile")
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Phone = strings.TrimSpace(input.Phone)
	if utf8.RuneCountInString(input.Name) < 2 || utf8.RuneCountInString(input.Name) > 100 || len(input.Phone) > 20 || !validPhone(input.Phone) {
		httpx.Error(w, 400, "invalid name or phone")
		return
	}
	var name, phone string
	err := h.DB.QueryRowContext(req.Context(), `UPDATE identity.users SET name=$1,phone=NULLIF($2,''),
        phone_verified_at=CASE WHEN phone IS DISTINCT FROM NULLIF($2,'') THEN NULL ELSE phone_verified_at END,
        updated_at=now() WHERE id=$3::uuid AND status='active' AND deleted_at IS NULL
        RETURNING name,COALESCE(phone,'')`, input.Name, input.Phone, user.ID).Scan(&name, &phone)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "account not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"name": name, "phone": phone}})
}

func (h Handler) ChangePassword(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		CurrentPassword string `json:"current_password"`
		NewPassword     string `json:"new_password"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid password request")
		return
	}
	if input.CurrentPassword == input.NewPassword {
		httpx.Error(w, 400, "new password must differ")
		return
	}
	nextHash, err := identity.HashPassword(input.NewPassword)
	if err != nil {
		httpx.Error(w, 400, "new password must be 12 to 1024 bytes")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var currentHash string
	err = tx.QueryRowContext(req.Context(), `SELECT COALESCE(password_hash,'') FROM identity.users
        WHERE id=$1::uuid AND status='active' AND deleted_at IS NULL FOR UPDATE`, user.ID).Scan(&currentHash)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "account not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	valid, _ := identity.VerifyPassword(currentHash, input.CurrentPassword)
	if !valid {
		httpx.Error(w, 401, "current password incorrect")
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET password_hash=$1,token_version=token_version+1,updated_at=now()
        WHERE id=$2::uuid`, nextHash, user.ID); err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE user_id=$1::uuid AND revoked_at IS NULL`, user.ID); err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id)
        VALUES($1::uuid,'account.password_changed','user',$2)`, user.ID, user.ID); err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) Sessions(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT family_id::text,MIN(created_at),MAX(expires_at),MAX(last_used_at)
        FROM identity.refresh_tokens WHERE user_id=$1::uuid AND revoked_at IS NULL AND expires_at>now()
        GROUP BY family_id ORDER BY MAX(expires_at) DESC LIMIT 100`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type session struct {
		ID         string `json:"id"`
		StartedAt  any    `json:"started_at"`
		ExpiresAt  any    `json:"expires_at"`
		LastUsedAt any    `json:"last_used_at"`
	}
	items := []session{}
	for rows.Next() {
		var item session
		var started, expires sql.NullTime
		var used sql.NullTime
		if err := rows.Scan(&item.ID, &started, &expires, &used); err != nil {
			unavailable(w)
			return
		}
		item.StartedAt = started.Time
		item.ExpiresAt = expires.Time
		if used.Valid {
			item.LastUsedAt = used.Time
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) RevokeSession(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid session id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	result, err := h.DB.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE family_id=$1::uuid AND user_id=$2::uuid AND revoked_at IS NULL`, id, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	n, _ := result.RowsAffected()
	if n == 0 {
		httpx.Error(w, 404, "session not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) RevokeAllSessions(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.users SET token_version=token_version+1,updated_at=now() WHERE id=$1::uuid`, user.ID); err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE user_id=$1::uuid AND revoked_at IS NULL`, user.ID); err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func validPhone(phone string) bool {
	if phone == "" {
		return true
	}
	if strings.HasPrefix(phone, "+") {
		phone = phone[1:]
	}
	if len(phone) < 8 || len(phone) > 15 {
		return false
	}
	for _, r := range phone {
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "account service unavailable") }
