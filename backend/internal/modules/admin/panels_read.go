package admin

import (
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type PanelsHandler struct{ DB *sql.DB }

func (h PanelsHandler) ListSellers(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT sp.id::text,u.email,sp.verification_status,COALESCE(sh.name,''),COALESCE(sh.status,'pending')
		FROM sellers.profiles sp JOIN identity.users u ON u.id=sp.user_id
		LEFT JOIN sellers.shops sh ON sh.seller_id=sp.id AND sh.deleted_at IS NULL
		ORDER BY sp.created_at DESC LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "sellers unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		ID                 string `json:"id"`
		Email              string `json:"email"`
		VerificationStatus string `json:"verification_status"`
		ShopName           string `json:"shop_name"`
		ShopStatus         string `json:"shop_status"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.ID, &r.Email, &r.VerificationStatus, &r.ShopName, &r.ShopStatus) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h PanelsHandler) ListCoupons(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,discount_type,status,created_at
		FROM marketing.coupons ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "coupons unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		ID           string    `json:"id"`
		Code         string    `json:"code"`
		DiscountType string    `json:"discount_type"`
		Status       string    `json:"status"`
		CreatedAt    time.Time `json:"created_at"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.ID, &r.Code, &r.DiscountType, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h PanelsHandler) ListTickets(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,subject,status,created_at
		FROM support.tickets ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "tickets unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		ID        string    `json:"id"`
		Code      string    `json:"code"`
		Subject   string    `json:"subject"`
		Status    string    `json:"status"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.ID, &r.Code, &r.Subject, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h PanelsHandler) ListSourcingOrders(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,provider,status,created_at
		FROM sourcing.external_orders ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		httpx.Error(w, 503, "sourcing unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		ID        string    `json:"id"`
		Provider  string    `json:"provider"`
		Status    string    `json:"status"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.ID, &r.Provider, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h PanelsHandler) ListPaymentMethods(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,provider,display_name,is_enabled FROM payments.methods ORDER BY code`)
	if err != nil {
		httpx.Error(w, 503, "payments unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		ID          string `json:"id"`
		Code        string `json:"code"`
		Provider    string `json:"provider"`
		DisplayName string `json:"display_name"`
		IsEnabled   bool   `json:"is_enabled"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.ID, &r.Code, &r.Provider, &r.DisplayName, &r.IsEnabled) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h PanelsHandler) ListSettings(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT key, value #>> '{}' FROM system_settings
		WHERE key NOT ILIKE '%secret%' AND key NOT ILIKE '%password%' AND key NOT ILIKE '%api_key%'
		ORDER BY key LIMIT 200`)
	if err != nil {
		httpx.Error(w, 503, "settings unavailable")
		return
	}
	defer rows.Close()
	out := map[string]string{}
	for rows.Next() {
		var k, v string
		if rows.Scan(&k, &v) == nil {
			out[k] = v
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": out})
}

func (h PanelsHandler) UpdateSetting(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Key   string `json:"key"`
		Value string `json:"value"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Key)) < 2 {
		httpx.Error(w, 400, "invalid setting payload")
		return
	}
	k := strings.TrimSpace(input.Key)
	b, _ := json.Marshal(input.Value)
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO system_settings(key,value,updated_at)
		VALUES($1,$2::jsonb,now()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`, k, b); err != nil {
		httpx.Error(w, 503, "settings unavailable")
		return
	}
	_, _ = h.DB.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id)
		VALUES($1::uuid,'setting.updated','system_setting',$2)`, user.ID, k)
	httpx.Write(w, 200, map[string]any{"success": true})
}
