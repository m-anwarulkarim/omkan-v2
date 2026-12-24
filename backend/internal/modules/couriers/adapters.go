package couriers

import (
	"encoding/json"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// SupportedCourierProviders covers BD, India, UK, and International adapters.
var SupportedCourierProviders = []string{
	"steadfast", "pathao", "redx", "shiprocket",
	"royal_mail", "dpd", "evri", "dhl", "fedex", "ups", "shippo",
}

// AdminListProviders returns configured courier integrations alongside adapter availability.
func (h Handler) AdminListProviders(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,provider,is_enabled,updated_at FROM couriers.integrations ORDER BY provider`)
	if err != nil {
		httpx.Error(w, 503, "couriers unavailable")
		return
	}
	defer rows.Close()
	type item struct {
		ID        string    `json:"id"`
		Provider  string    `json:"provider"`
		IsEnabled bool      `json:"is_enabled"`
		UpdatedAt time.Time `json:"updated_at"`
	}
	items := []item{}
	for rows.Next() {
		var it item
		if err := rows.Scan(&it.ID, &it.Provider, &it.IsEnabled, &it.UpdatedAt); err != nil {
			httpx.Error(w, 503, "couriers unavailable")
			return
		}
		items = append(items, it)
	}
	httpx.Write(w, 200, map[string]any{
		"success":             true,
		"data":                items,
		"supported_providers": SupportedCourierProviders,
	})
}

// SteadfastWebhook records idempotent parcel status callbacks from Steadfast.
func (h Handler) SteadfastWebhook(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 32<<10)
	var input struct {
		ConsignmentID string `json:"consignment_id"`
		Invoice       string `json:"invoice"`
		Status        string `json:"status"`
	}
	dec := json.NewDecoder(req.Body)
	if dec.Decode(&input) != nil || strings.TrimSpace(input.Status) == "" ||
		(strings.TrimSpace(input.ConsignmentID) == "" && strings.TrimSpace(input.Invoice) == "") {
		httpx.Error(w, 400, "invalid courier webhook payload")
		return
	}
	status := strings.ToLower(strings.TrimSpace(input.Status))
	res, err := h.DB.ExecContext(req.Context(), `UPDATE couriers.shipments
		SET status=$1, last_checked_at=now(), updated_at=now()
		WHERE (consignment_id=$2 AND $2 <> '') OR (provider_invoice=$3 AND $3 <> '')`,
		status, strings.TrimSpace(input.ConsignmentID), strings.TrimSpace(input.Invoice))
	if err != nil {
		httpx.Error(w, 503, "couriers unavailable")
		return
	}
	n, _ := res.RowsAffected()
	httpx.Write(w, 200, map[string]any{"success": true, "updated": n})
}
