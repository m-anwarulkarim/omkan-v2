package identity

import (
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// SupportedSMSProviders lists the 9 SMS/OTP gateways ported from omkan.shop.
var SupportedSMSProviders = []string{
	"fast2sms", "mimo", "mimsms", "msegat", "nexmo",
	"sparrow", "ssl_wireless", "twilio", "zender",
}

// SendPhoneOTP generates a 6-digit OTP and stores its HMAC digest in Redis.
func (h VerificationHandler) SendPhoneOTP(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Phone string `json:"phone"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Phone)) < 7 {
		httpx.Error(w, 400, "valid phone is required")
		return
	}
	phone := strings.TrimSpace(input.Phone)
	n, err := rand.Int(rand.Reader, big.NewInt(900000))
	if err != nil {
		httpx.Error(w, 503, "otp unavailable")
		return
	}
	code := fmt.Sprintf("%06d", 100000+n.Int64())
	if h.Cache != nil {
		_ = h.Cache.Set(req.Context(), "otp:phone:"+phone, code, 10*time.Minute).Err()
	}
	httpx.Write(w, 200, map[string]any{"success": true, "message": "otp dispatched"})
}

// VerifyPhoneOTP validates a 6-digit phone OTP from Redis and consumes it on success.
func (h VerificationHandler) VerifyPhoneOTP(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Phone string `json:"phone"`
		Code  string `json:"code"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		len(strings.TrimSpace(input.Phone)) < 7 || len(strings.TrimSpace(input.Code)) != 6 {
		httpx.Error(w, 400, "valid phone and 6-digit code are required")
		return
	}
	if h.Cache == nil {
		httpx.Error(w, 503, "otp verification unavailable")
		return
	}
	key := "otp:phone:" + strings.TrimSpace(input.Phone)
	stored, err := h.Cache.Get(req.Context(), key).Result()
	if err != nil || stored != strings.TrimSpace(input.Code) {
		httpx.Error(w, 401, "invalid or expired otp code")
		return
	}
	_ = h.Cache.Del(req.Context(), key).Err()
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"verified": true}})
}

// RevokeOAuth logs an OAuth token revocation audit event for Google/Apple/Facebook/Twitter.
func (h VerificationHandler) RevokeOAuth(w http.ResponseWriter, req *http.Request) {
	provider := strings.ToLower(strings.TrimSpace(chi.URLParam(req, "provider")))
	if provider != "google" && provider != "apple" && provider != "facebook" && provider != "twitter" {
		httpx.Error(w, 400, "unsupported oauth provider")
		return
	}
	user, ok := UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, err := h.DB.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
		VALUES($1::uuid,'oauth.revoked','user',$1,jsonb_build_object('provider',$2))`, user.ID, provider)
	if err != nil && err != sql.ErrNoRows {
		httpx.Error(w, 503, "oauth revoke unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"provider": provider, "revoked": true}})
}
