package admin

import (
	"database/sql"
	"encoding/csv"
	"encoding/json"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type SettingsHandler struct{ DB *sql.DB }

// ListModules returns all modules.* feature toggles from system_settings.
func (h SettingsHandler) ListModules(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT key, value #>> '{}' FROM system_settings WHERE key LIKE 'modules.%.enabled' ORDER BY key`)
	if err != nil {
		httpx.Error(w, 503, "settings unavailable")
		return
	}
	defer rows.Close()
	toggles := map[string]bool{}
	for rows.Next() {
		var k, v string
		if rows.Scan(&k, &v) == nil {
			toggles[k] = v == "true" || v == "1"
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": toggles})
}

// SetModuleToggle enables or disables a modular feature toggle with audit logging.
func (h SettingsHandler) SetModuleToggle(w http.ResponseWriter, req *http.Request) {
	key := strings.TrimSpace(chi.URLParam(req, "key"))
	if !strings.HasPrefix(key, "modules.") || !strings.HasSuffix(key, ".enabled") || len(key) > 80 {
		httpx.Error(w, 400, "invalid module toggle key")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Enabled bool `json:"enabled"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid toggle payload")
		return
	}
	val, _ := json.Marshal(strconv.FormatBool(input.Enabled))
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO system_settings(key,value,updated_at)
		VALUES($1,$2::jsonb,now()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`, key, val); err != nil {
		httpx.Error(w, 503, "settings unavailable")
		return
	}
	_, _ = h.DB.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
		VALUES($1::uuid,'module.toggled','system_setting',$2,jsonb_build_object('enabled',$3))`, user.ID, key, input.Enabled)
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"key": key, "enabled": input.Enabled}})
}

func (h SettingsHandler) AuditLogs(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,actor_id::text,action,entity_type,entity_id,created_at
		FROM audit_logs ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "audit logs unavailable")
		return
	}
	defer rows.Close()
	type entry struct {
		ID         string    `json:"id"`
		ActorID    *string   `json:"actor_id"`
		Action     string    `json:"action"`
		EntityType string    `json:"entity_type"`
		EntityID   string    `json:"entity_id"`
		CreatedAt  time.Time `json:"created_at"`
	}
	items := []entry{}
	for rows.Next() {
		var e entry
		if rows.Scan(&e.ID, &e.ActorID, &e.Action, &e.EntityType, &e.EntityID, &e.CreatedAt) == nil {
			items = append(items, e)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h SettingsHandler) CreateCoupon(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Code         string   `json:"code"`
		DiscountType string   `json:"discount_type"`
		ValueMinor   *int64   `json:"value_minor"`
		ValuePercent *float64 `json:"value_percent"`
		Currency     *string  `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		len(strings.TrimSpace(input.Code)) < 2 || (input.DiscountType != "fixed" && input.DiscountType != "percent") {
		httpx.Error(w, 400, "invalid coupon payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO marketing.coupons
		(code,discount_type,value_minor,value_percent,currency,status)
		VALUES($1,$2,$3,$4,$5,'active') RETURNING id::text`,
		strings.ToUpper(strings.TrimSpace(input.Code)), input.DiscountType, input.ValueMinor, input.ValuePercent, input.Currency).Scan(&id)
	if err != nil {
		httpx.Error(w, 409, "coupon could not be created")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

func (h SettingsHandler) UpsertPage(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 64<<10)
	var input struct {
		Slug    string `json:"slug"`
		Title   string `json:"title"`
		Content string `json:"content"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.Slug) == "" || strings.TrimSpace(input.Title) == "" {
		httpx.Error(w, 400, "invalid cms page payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO content.pages(slug,title,content,is_published)
		VALUES($1,$2,$3,true)
		ON CONFLICT (lower(slug)) DO UPDATE SET title=EXCLUDED.title, content=EXCLUDED.content, updated_at=now()
		RETURNING id::text`,
		strings.ToLower(strings.TrimSpace(input.Slug)), strings.TrimSpace(input.Title), input.Content).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "cms unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

// ExportOrdersCSV streams a sanitized CSV export of orders for admin reporting.
func (h SettingsHandler) ExportOrdersCSV(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT order_number,status,fulfillment_status,currency,total_minor,placed_at
		FROM commerce.orders WHERE deleted_at IS NULL ORDER BY placed_at DESC LIMIT 1000`)
	if err != nil {
		httpx.Error(w, 503, "export unavailable")
		return
	}
	defer rows.Close()
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", "attachment; filename=orders-report.csv")
	cw := csv.NewWriter(w)
	_ = cw.Write([]string{"order_number", "status", "fulfillment_status", "currency", "total_minor", "placed_at"})
	for rows.Next() {
		var num, status, fulfill, cur string
		var total int64
		var placed time.Time
		if rows.Scan(&num, &status, &fulfill, &cur, &total, &placed) == nil {
			_ = cw.Write([]string{num, status, fulfill, cur, strconv.FormatInt(total, 10), placed.Format(time.RFC3339)})
		}
	}
	cw.Flush()
}
