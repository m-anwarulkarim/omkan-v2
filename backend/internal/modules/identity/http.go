package identity

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
	"github.com/redis/go-redis/v9"
)

const refreshCookieName = "omkan_refresh"

var rateIncrement = redis.NewScript(`local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n`)

type Handler struct {
	Service      *Service
	Cache        *redis.Client
	PublicAppURL string
	Production   bool
}

func (h Handler) Login(w http.ResponseWriter, req *http.Request) {
	if !h.sameOrigin(req) {
		writeError(w, http.StatusForbidden, "origin not allowed")
		return
	}
	if !h.allowLogin(w, req) {
		return
	}
	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := decodeJSON(w, req, &input); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request")
		return
	}
	session, err := h.Service.Login(req.Context(), input.Email, input.Password)
	if err != nil {
		if errors.Is(err, ErrUnauthorized) || errors.Is(err, ErrInactive) {
			writeError(w, http.StatusUnauthorized, "invalid credentials")
		} else {
			writeError(w, http.StatusServiceUnavailable, "login unavailable")
		}
		return
	}
	h.setRefreshCookie(w, session.RefreshToken, int(refreshLifetime.Seconds()))
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "data": session})
}

func (h Handler) Refresh(w http.ResponseWriter, req *http.Request) {
	if !h.sameOrigin(req) {
		writeError(w, http.StatusForbidden, "origin not allowed")
		return
	}
	cookie, err := req.Cookie(refreshCookieName)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "invalid session")
		return
	}
	session, err := h.Service.Refresh(req.Context(), cookie.Value)
	if err != nil {
		if errors.Is(err, ErrUnauthorized) {
			h.setRefreshCookie(w, "", -1)
			writeError(w, http.StatusUnauthorized, "invalid session")
		} else {
			writeError(w, http.StatusServiceUnavailable, "refresh unavailable")
		}
		return
	}
	h.setRefreshCookie(w, session.RefreshToken, int(refreshLifetime.Seconds()))
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "data": session})
}

func (h Handler) Logout(w http.ResponseWriter, req *http.Request) {
	if !h.sameOrigin(req) {
		writeError(w, http.StatusForbidden, "origin not allowed")
		return
	}
	if cookie, err := req.Cookie(refreshCookieName); err == nil {
		if err := h.Service.Logout(req.Context(), cookie.Value); err != nil {
			writeError(w, http.StatusServiceUnavailable, "logout unavailable")
			return
		}
	}
	h.setRefreshCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) Me(w http.ResponseWriter, req *http.Request) {
	user, ok := UserFromContext(req.Context())
	if !ok {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"success": true, "data": user})
}

func (h Handler) setRefreshCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: refreshCookieName, Value: value, Path: "/api/v1/auth",
		HttpOnly: true, Secure: h.Production, SameSite: http.SameSiteStrictMode,
		MaxAge: maxAge,
	})
}

func (h Handler) sameOrigin(req *http.Request) bool {
	origin := req.Header.Get("Origin")
	if origin == "" {
		return true
	}
	parsed, err := url.Parse(origin)
	expected, expectedErr := url.Parse(h.PublicAppURL)
	return err == nil && expectedErr == nil && parsed.Scheme == expected.Scheme && strings.EqualFold(parsed.Host, expected.Host)
}

func (h Handler) allowLogin(w http.ResponseWriter, req *http.Request) bool {
	ip := req.Header.Get("X-Real-IP")
	if ip == "" {
		ip, _, _ = net.SplitHostPort(req.RemoteAddr)
	}
	digest := sha256.Sum256([]byte(ip))
	key := "auth:login:" + hex.EncodeToString(digest[:])
	count, err := rateIncrement.Run(req.Context(), h.Cache, []string{key}, 300).Int64()
	if err != nil {
		writeError(w, http.StatusServiceUnavailable, "login temporarily unavailable")
		return false
	}
	if count > 10 {
		writeError(w, http.StatusTooManyRequests, "try again later")
		return false
	}
	return true
}

func decodeJSON(w http.ResponseWriter, req *http.Request, into any) error {
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	decoder := json.NewDecoder(req.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(into); err != nil {
		return err
	}
	if err := decoder.Decode(new(any)); err != io.EOF {
		return io.ErrUnexpectedEOF
	}
	return nil
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	httpx.Write(w, status, value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	httpx.Error(w, status, message)
}
