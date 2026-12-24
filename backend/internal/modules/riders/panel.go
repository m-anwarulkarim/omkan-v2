package riders

import (
	"database/sql"
	"errors"
	"net/http"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) Overview(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var riderID string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text FROM riders.profiles WHERE user_id=$1::uuid`, user.ID).Scan(&riderID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{
			"success": true,
			"data": map[string]any{
				"assigned_count": 0, "picked_up_count": 0, "on_the_way_count": 0,
				"delivered_count": 0, "cancelled_count": 0,
				"cod_unsettled_minor": 0, "total_collected_minor": 0, "total_earned_minor": 0,
			},
		})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var assigned, pickedUp, onTheWay, delivered, cancelled int64
	_ = h.DB.QueryRowContext(req.Context(), `SELECT
		count(*) FILTER (WHERE status='assigned'),
		count(*) FILTER (WHERE status='picked_up'),
		count(*) FILTER (WHERE status='on_the_way'),
		count(*) FILTER (WHERE status='delivered'),
		count(*) FILTER (WHERE status='cancelled')
		FROM riders.jobs WHERE rider_id=$1::uuid`, riderID).
		Scan(&assigned, &pickedUp, &onTheWay, &delivered, &cancelled)
	var codUnsettled, totalCollected, totalEarned int64
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor) FILTER (WHERE settled_at IS NULL),0), COALESCE(SUM(amount_minor),0)
		FROM riders.cod_collections WHERE rider_id=$1::uuid`, riderID).Scan(&codUnsettled, &totalCollected)
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM riders.earnings WHERE rider_id=$1::uuid`, riderID).Scan(&totalEarned)
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"assigned_count":        assigned,
			"picked_up_count":       pickedUp,
			"on_the_way_count":      onTheWay,
			"delivered_count":       delivered,
			"cancelled_count":       cancelled,
			"cod_unsettled_minor":   codUnsettled,
			"total_collected_minor": totalCollected,
			"total_earned_minor":    totalEarned,
		},
	})
}

func (h Handler) ListCollections(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT c.id::text, o.order_number, c.amount_minor, c.currency, c.collected_at, c.settled_at
		FROM riders.cod_collections c
		JOIN riders.jobs j ON j.id=c.job_id
		JOIN commerce.orders o ON o.id=j.order_id
		JOIN riders.profiles rp ON rp.id=c.rider_id
		WHERE rp.user_id=$1::uuid ORDER BY c.collected_at DESC LIMIT 100`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string     `json:"id"`
		OrderNumber string     `json:"order_number"`
		AmountMinor int64      `json:"amount_minor"`
		Currency    string     `json:"currency"`
		CollectedAt time.Time  `json:"collected_at"`
		SettledAt   *time.Time `json:"settled_at,omitempty"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		var settled sql.NullTime
		if rows.Scan(&r.ID, &r.OrderNumber, &r.AmountMinor, &r.Currency, &r.CollectedAt, &settled) == nil {
			if settled.Valid {
				r.SettledAt = &settled.Time
			}
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) ListEarnings(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT e.id::text, o.order_number, e.amount_minor, e.currency, e.earned_at
		FROM riders.earnings e
		JOIN riders.jobs j ON j.id=e.job_id
		JOIN commerce.orders o ON o.id=j.order_id
		JOIN riders.profiles rp ON rp.id=e.rider_id
		WHERE rp.user_id=$1::uuid ORDER BY e.earned_at DESC LIMIT 100`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type earning struct {
		ID          string    `json:"id"`
		OrderNumber string    `json:"order_number"`
		AmountMinor int64     `json:"amount_minor"`
		Currency    string    `json:"currency"`
		EarnedAt    time.Time `json:"earned_at"`
	}
	earnings := []earning{}
	for rows.Next() {
		var r earning
		if rows.Scan(&r.ID, &r.OrderNumber, &r.AmountMinor, &r.Currency, &r.EarnedAt) == nil {
			earnings = append(earnings, r)
		}
	}

	pRows, pErr := h.DB.QueryContext(req.Context(), `SELECT p.id::text, p.amount_minor, p.currency, p.status, p.requested_at
		FROM riders.payout_requests p
		JOIN riders.profiles rp ON rp.id=p.rider_id
		WHERE rp.user_id=$1::uuid ORDER BY p.requested_at DESC LIMIT 50`, user.ID)
	type payout struct {
		ID          string    `json:"id"`
		AmountMinor int64     `json:"amount_minor"`
		Currency    string    `json:"currency"`
		Status      string    `json:"status"`
		RequestedAt time.Time `json:"requested_at"`
	}
	payouts := []payout{}
	if pErr == nil {
		defer pRows.Close()
		for pRows.Next() {
			var p payout
			if pRows.Scan(&p.ID, &p.AmountMinor, &p.Currency, &p.Status, &p.RequestedAt) == nil {
				payouts = append(payouts, p)
			}
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"earnings": earnings, "payouts": payouts}})
}

func (h Handler) ListCancelRequests(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT cr.id::text, cr.job_id::text, o.order_number, cr.reason, cr.status, cr.created_at
		FROM riders.cancel_requests cr
		JOIN riders.jobs j ON j.id=cr.job_id
		JOIN commerce.orders o ON o.id=j.order_id
		JOIN riders.profiles rp ON rp.id=cr.rider_id
		WHERE rp.user_id=$1::uuid ORDER BY cr.created_at DESC LIMIT 50`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string    `json:"id"`
		JobID       string    `json:"job_id"`
		OrderNumber string    `json:"order_number"`
		Reason      string    `json:"reason"`
		Status      string    `json:"status"`
		CreatedAt   time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		if rows.Scan(&r.ID, &r.JobID, &r.OrderNumber, &r.Reason, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
