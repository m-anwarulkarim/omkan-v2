package extensions

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/providers"
)

// ReservePreorder creates a customer preorder reservation for an active campaign.
func (h Handler) ReservePreorder(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		CampaignID string `json:"campaign_id"`
		Quantity   int    `json:"quantity"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.CampaignID) || input.Quantity < 1 {
		httpx.Error(w, 400, "invalid preorder payload")
		return
	}
	var deposit int64
	var cur string
	err := h.DB.QueryRowContext(req.Context(), `SELECT deposit_minor,currency FROM preorder.campaigns
		WHERE id=$1::uuid AND status='active'`, input.CampaignID).Scan(&deposit, &cur)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "active preorder campaign not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "preorder unavailable")
		return
	}
	var id string
	opKey := "preorder:" + input.CampaignID + ":" + user.ID + ":" + strconv.FormatInt(time.Now().UnixNano(), 10)
	err = h.DB.QueryRowContext(req.Context(), `INSERT INTO preorder.reservations
		(campaign_id,customer_id,quantity,operation_key,status)
		VALUES($1::uuid,$2::uuid,$3,$4,'reserved') RETURNING id::text`,
		input.CampaignID, user.ID, input.Quantity, opKey).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "preorder unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "status": "reserved"}})
}

// AffiliateWithdraw submits an affiliate withdrawal request against approved commissions.
func (h Handler) AffiliateWithdraw(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		AmountMinor int64  `json:"amount_minor"`
		Currency    string `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.AmountMinor <= 0 || len(input.Currency) != 3 {
		httpx.Error(w, 400, "invalid withdraw request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "affiliate unavailable")
		return
	}
	defer tx.Rollback()

	var profileID string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM affiliate.profiles WHERE user_id=$1::uuid AND status='active' FOR UPDATE`, user.ID).Scan(&profileID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 403, "active affiliate profile required")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "affiliate unavailable")
		return
	}
	var earned, requested int64
	_ = tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM affiliate.commissions WHERE profile_id=$1::uuid AND status='approved'`, profileID).Scan(&earned)
	_ = tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM affiliate.payout_requests WHERE profile_id=$1::uuid AND status IN ('requested','approved','paid')`, profileID).Scan(&requested)
	if earned-requested < input.AmountMinor {
		httpx.Error(w, 409, "insufficient affiliate balance")
		return
	}
	var reqID string
	if err := tx.QueryRowContext(req.Context(), `INSERT INTO affiliate.payout_requests(profile_id,amount_minor,currency,status)
		VALUES($1::uuid,$2,$3,'requested') RETURNING id::text`, profileID, input.AmountMinor, strings.ToUpper(input.Currency)).Scan(&reqID); err != nil {
		httpx.Error(w, 503, "affiliate unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "affiliate unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": reqID, "status": "requested"}})
}

// Search executes 3-tier search: (1) local catalog -> (2) Kazi connected stores -> (3) Kazi global sourcing.
func (h Handler) Search(w http.ResponseWriter, req *http.Request) {
	q := strings.TrimSpace(req.URL.Query().Get("q"))
	if len(q) < 1 || len(q) > 120 {
		httpx.Error(w, 400, "search query q is required")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,name,slug FROM catalog.products
		WHERE status='published' AND deleted_at IS NULL AND name ILIKE '%'||$1||'%'
		ORDER BY published_at DESC LIMIT 24`, q)
	if err != nil {
		httpx.Error(w, 503, "search unavailable")
		return
	}
	defer rows.Close()
	type localHit struct {
		ID   string `json:"id"`
		Name string `json:"name"`
		Slug string `json:"slug"`
	}
	local := []localHit{}
	for rows.Next() {
		var it localHit
		if rows.Scan(&it.ID, &it.Name, &it.Slug) == nil {
			local = append(local, it)
		}
	}
	tier := "local"
	var external any
	if len(local) == 0 {
		kaziURL := strings.TrimRight(os.Getenv("KAZI_API_URL"), "/")
		kaziKey := os.Getenv("KAZI_API_KEY")
		if kaziURL != "" && kaziKey != "" {
			var resp map[string]any
			if _, err := providers.PostJSON(req.Context(), kaziURL+"/api/v1/ext/search",
				map[string]string{"X-API-Key": kaziKey}, map[string]any{"query": q}, &resp); err == nil {
				tier = "kazi_fallback"
				external = resp["data"]
			}
		}
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"query":    q,
			"tier":     tier,
			"local":    local,
			"external": external,
		},
	})
}
