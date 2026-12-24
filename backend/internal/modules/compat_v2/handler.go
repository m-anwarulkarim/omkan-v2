package compat_v2

import (
	"database/sql"
	"net/http"
	"strings"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct {
	DB        *sql.DB
	SystemKey string
}

// EnsureSystemKey enforces the mobile app System-Key header when configured.
func (h Handler) EnsureSystemKey(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if strings.TrimSpace(h.SystemKey) != "" && req.Header.Get("System-Key") != h.SystemKey {
			httpx.Error(w, 403, "invalid system key")
			return
		}
		next.ServeHTTP(w, req)
	})
}

func (h Handler) BusinessSettings(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT key,value FROM system_settings LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "compat settings unavailable")
		return
	}
	defer rows.Close()
	type pair struct {
		Type  string `json:"type"`
		Value any    `json:"value"`
	}
	items := []pair{}
	for rows.Next() {
		var k string
		var v any
		if rows.Scan(&k, &v) == nil {
			items = append(items, pair{Type: k, Value: v})
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) Categories(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,name,slug FROM catalog.categories WHERE status='active' ORDER BY sort_order,name LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "compat categories unavailable")
		return
	}
	defer rows.Close()
	type cat struct {
		ID   string `json:"id"`
		Name string `json:"name"`
		Slug string `json:"slug"`
	}
	items := []cat{}
	for rows.Next() {
		var c cat
		if rows.Scan(&c.ID, &c.Name, &c.Slug) == nil {
			items = append(items, c)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) Products(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,name,slug FROM catalog.products WHERE status='published' AND deleted_at IS NULL ORDER BY published_at DESC LIMIT 50`)
	if err != nil {
		httpx.Error(w, 503, "compat products unavailable")
		return
	}
	defer rows.Close()
	type prod struct {
		ID   string `json:"id"`
		Name string `json:"name"`
		Slug string `json:"slug"`
	}
	items := []prod{}
	for rows.Next() {
		var p prod
		if rows.Scan(&p.ID, &p.Name, &p.Slug) == nil {
			items = append(items, p)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
