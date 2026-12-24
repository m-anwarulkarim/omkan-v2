package identity

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"math/big"
	"net"
	"net/http"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
	mailtransport "github.com/kaz2cu/omkan-v2/backend/internal/platform/mail"
	"github.com/redis/go-redis/v9"
)

type VerificationHandler struct {
	DB     *sql.DB
	Cache  *redis.Client
	Mail   mailtransport.Sender
	Secret []byte
}

func (h VerificationHandler) Register(w http.ResponseWriter, req *http.Request) {
	if !h.ready(w) {
		return
	}
	var input struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !readCodeJSON(w, req, &input) {
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Email = normalizeEmail(input.Email)
	if !validEmail(input.Email) || utf8.RuneCountInString(input.Name) < 2 || utf8.RuneCountInString(input.Name) > 100 {
		httpx.Error(w, 400, "invalid name or email")
		return
	}
	hash, err := HashPassword(input.Password)
	if err != nil {
		httpx.Error(w, 400, "password must be 12 to 1024 bytes")
		return
	}
	if !h.allowEmail(w, req, input.Email) {
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		verificationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var userID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO identity.users(name,email,password_hash,status)
        VALUES($1,$2,$3,'pending') ON CONFLICT DO NOTHING RETURNING id::text`, input.Name, input.Email, hash).Scan(&userID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 202, map[string]any{"success": true, "message": "If eligible, a verification code will be sent"})
		return
	}
	if err != nil {
		verificationUnavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.customer_profiles(user_id) VALUES($1::uuid)`, userID); err != nil {
		verificationUnavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.user_roles(user_id,role_id)
        SELECT $1::uuid,id FROM identity.roles WHERE code='customer'`, userID); err != nil {
		verificationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		verificationUnavailable(w)
		return
	}
	if err = h.sendChallenge(req.Context(), userID, input.Email, "verify_email"); err != nil {
		verificationUnavailable(w)
		return
	}
	httpx.Write(w, 202, map[string]any{"success": true, "message": "If eligible, a verification code will be sent"})
}

func (h VerificationHandler) ResendVerification(w http.ResponseWriter, req *http.Request) {
	h.requestCode(w, req, "verify_email")
}
func (h VerificationHandler) ForgotPassword(w http.ResponseWriter, req *http.Request) {
	h.requestCode(w, req, "reset_password")
}

func (h VerificationHandler) requestCode(w http.ResponseWriter, req *http.Request, purpose string) {
	if !h.ready(w) {
		return
	}
	var input struct {
		Email string `json:"email"`
	}
	if !readCodeJSON(w, req, &input) {
		return
	}
	input.Email = normalizeEmail(input.Email)
	if !validEmail(input.Email) {
		httpx.Error(w, 400, "invalid email")
		return
	}
	if !h.allowEmail(w, req, input.Email) {
		return
	}
	status := "pending"
	if purpose == "reset_password" {
		status = "active"
	}
	var userID string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text FROM identity.users
        WHERE lower(email)=$1 AND status=$2 AND deleted_at IS NULL`, input.Email, status).Scan(&userID)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		verificationUnavailable(w)
		return
	}
	if err == nil {
		if err = h.sendChallenge(req.Context(), userID, input.Email, purpose); err != nil {
			slog.Error("verification delivery failed", "purpose", purpose, "error", err)
		}
	}
	httpx.Write(w, 202, map[string]any{"success": true, "message": "If eligible, a code will be sent"})
}

func (h VerificationHandler) VerifyEmail(w http.ResponseWriter, req *http.Request) {
	if !h.ready(w) {
		return
	}
	var input struct {
		Email string `json:"email"`
		Code  string `json:"code"`
	}
	if !readCodeJSON(w, req, &input) {
		return
	}
	input.Email = normalizeEmail(input.Email)
	if !validEmail(input.Email) || !validCode(input.Code) {
		httpx.Error(w, 400, "invalid code")
		return
	}
	tx, userID, ok := h.verifyCode(w, req.Context(), input.Email, input.Code, "verify_email")
	if !ok {
		return
	}
	defer tx.Rollback()
	result, err := tx.ExecContext(req.Context(), `UPDATE identity.users SET email_verified_at=now(),status='active',updated_at=now()
        WHERE id=$1::uuid AND status='pending' AND lower(email)=$2`, userID, input.Email)
	if err != nil {
		verificationUnavailable(w)
		return
	}
	n, _ := result.RowsAffected()
	if n == 0 {
		httpx.Error(w, 409, "account state changed")
		return
	}
	if err = tx.Commit(); err != nil {
		verificationUnavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h VerificationHandler) ResetPassword(w http.ResponseWriter, req *http.Request) {
	if !h.ready(w) {
		return
	}
	var input struct {
		Email       string `json:"email"`
		Code        string `json:"code"`
		NewPassword string `json:"new_password"`
	}
	if !readCodeJSON(w, req, &input) {
		return
	}
	input.Email = normalizeEmail(input.Email)
	if !validEmail(input.Email) || !validCode(input.Code) {
		httpx.Error(w, 400, "invalid code")
		return
	}
	hash, err := HashPassword(input.NewPassword)
	if err != nil {
		httpx.Error(w, 400, "new password must be 12 to 1024 bytes")
		return
	}
	tx, userID, ok := h.verifyCode(w, req.Context(), input.Email, input.Code, "reset_password")
	if !ok {
		return
	}
	defer tx.Rollback()
	result, err := tx.ExecContext(req.Context(), `UPDATE identity.users SET password_hash=$1,token_version=token_version+1,updated_at=now()
        WHERE id=$2::uuid AND status='active' AND lower(email)=$3`, hash, userID, input.Email)
	if err != nil {
		verificationUnavailable(w)
		return
	}
	n, _ := result.RowsAffected()
	if n == 0 {
		httpx.Error(w, 409, "account state changed")
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE identity.refresh_tokens SET revoked_at=now()
        WHERE user_id=$1::uuid AND revoked_at IS NULL`, userID); err != nil {
		verificationUnavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id)
        VALUES($1::uuid,'account.password_reset','user',$2)`, userID, userID); err != nil {
		verificationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		verificationUnavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h VerificationHandler) verifyCode(w http.ResponseWriter, ctx context.Context, email, code, purpose string) (*sql.Tx, string, bool) {
	tx, err := h.DB.BeginTx(ctx, nil)
	if err != nil {
		verificationUnavailable(w)
		return nil, "", false
	}
	var id, userID, stored string
	var attempts int
	var expires time.Time
	err = tx.QueryRowContext(ctx, `SELECT id::text,user_id::text,code_hash,attempts,expires_at
        FROM identity.otp_challenges WHERE destination=$1 AND purpose=$2 AND consumed_at IS NULL
        ORDER BY created_at DESC,id DESC LIMIT 1 FOR UPDATE`, email, purpose).Scan(&id, &userID, &stored, &attempts, &expires)
	if err != nil {
		_ = tx.Rollback()
		if errors.Is(err, sql.ErrNoRows) {
			httpx.Error(w, 400, "invalid or expired code")
		} else {
			verificationUnavailable(w)
		}
		return nil, "", false
	}
	if attempts >= 5 || !time.Now().Before(expires) {
		_ = tx.Rollback()
		httpx.Error(w, 400, "invalid or expired code")
		return nil, "", false
	}
	expected := h.codeHash(email, purpose, code)
	if subtle.ConstantTimeCompare([]byte(stored), []byte(expected)) != 1 {
		_, err = tx.ExecContext(ctx, `UPDATE identity.otp_challenges SET attempts=attempts+1 WHERE id=$1::uuid`, id)
		if err == nil {
			err = tx.Commit()
		} else {
			_ = tx.Rollback()
		}
		if err != nil {
			verificationUnavailable(w)
		} else {
			httpx.Error(w, 400, "invalid or expired code")
		}
		return nil, "", false
	}
	if _, err = tx.ExecContext(ctx, `UPDATE identity.otp_challenges SET consumed_at=now() WHERE id=$1::uuid`, id); err != nil {
		_ = tx.Rollback()
		verificationUnavailable(w)
		return nil, "", false
	}
	return tx, userID, true
}

func (h VerificationHandler) sendChallenge(ctx context.Context, userID, email, purpose string) error {
	code, err := newCode()
	if err != nil {
		return err
	}
	tx, err := h.DB.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err = tx.ExecContext(ctx, `UPDATE identity.otp_challenges SET consumed_at=now()
        WHERE destination=$1 AND purpose=$2 AND consumed_at IS NULL`, email, purpose); err != nil {
		return err
	}
	var challengeID string
	err = tx.QueryRowContext(ctx, `INSERT INTO identity.otp_challenges(user_id,destination,purpose,code_hash,expires_at)
        VALUES($1::uuid,$2,$3,$4,now()+interval '10 minutes') RETURNING id::text`, userID, email, purpose, h.codeHash(email, purpose, code)).Scan(&challengeID)
	if err != nil {
		return err
	}
	if err = tx.Commit(); err != nil {
		return err
	}
	if err = h.Mail.SendCode(ctx, email, code, purpose); err != nil {
		_, _ = h.DB.ExecContext(context.Background(), `UPDATE identity.otp_challenges SET consumed_at=now()
            WHERE id=$1::uuid AND consumed_at IS NULL`, challengeID)
		return err
	}
	return nil
}

func (h VerificationHandler) codeHash(email, purpose, code string) string {
	mac := hmac.New(sha256.New, h.Secret)
	_, _ = mac.Write([]byte(purpose + ":" + email + ":" + code))
	return hex.EncodeToString(mac.Sum(nil))
}

func (h VerificationHandler) ready(w http.ResponseWriter) bool {
	if h.Mail == nil || h.Cache == nil || len(h.Secret) < 32 {
		httpx.Error(w, 503, "verification unavailable")
		return false
	}
	return true
}

func (h VerificationHandler) allowEmail(w http.ResponseWriter, req *http.Request, email string) bool {
	ip := req.Header.Get("X-Real-IP")
	if ip == "" {
		ip, _, _ = net.SplitHostPort(req.RemoteAddr)
	}
	ipSum := sha256.Sum256([]byte(ip))
	emailSum := sha256.Sum256([]byte(email))
	ipKey := "auth:email:ip:" + hex.EncodeToString(ipSum[:])
	emailKey := "auth:email:destination:" + hex.EncodeToString(emailSum[:])
	count, err := rateIncrement.Run(req.Context(), h.Cache, []string{ipKey}, 3600).Int64()
	if err != nil {
		verificationUnavailable(w)
		return false
	}
	if count > 20 {
		httpx.Error(w, 429, "try again later")
		return false
	}
	allowed, err := h.Cache.SetNX(req.Context(), emailKey, "1", time.Minute).Result()
	if err != nil {
		verificationUnavailable(w)
		return false
	}
	if !allowed {
		httpx.Error(w, 429, "try again later")
		return false
	}
	return true
}

func readCodeJSON(w http.ResponseWriter, req *http.Request, value any) bool {
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(value) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid request")
		return false
	}
	return true
}

func normalizeEmail(raw string) string { return strings.ToLower(strings.TrimSpace(raw)) }
func validEmail(email string) bool {
	if len(email) < 3 || len(email) > 254 {
		return false
	}
	parsed, err := mail.ParseAddress(email)
	return err == nil && parsed.Address == email && strings.Contains(email, "@")
}
func validCode(code string) bool {
	if len(code) != 8 {
		return false
	}
	for _, digit := range code {
		if digit < '0' || digit > '9' {
			return false
		}
	}
	return true
}
func newCode() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(100000000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%08d", n.Int64()), nil
}
func verificationUnavailable(w http.ResponseWriter) { httpx.Error(w, 503, "verification unavailable") }
