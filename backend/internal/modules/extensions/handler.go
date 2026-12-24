package extensions

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

func (h Handler) AffiliateOverview(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var id, status, code string
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text,status,referral_code FROM affiliate.profiles WHERE user_id=$1::uuid`, user.ID).
		Scan(&id, &status, &code)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"enrolled": false}})
		return
	}
	if err != nil {
		httpx.Error(w, 503, "affiliate unavailable")
		return
	}
	var earned int64
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0) FROM affiliate.commissions WHERE profile_id=$1::uuid AND status='approved'`, id).Scan(&earned)
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"enrolled":      true,
			"status":        status,
			"referral_code": code,
			"earned_minor":  earned,
		},
	})
}

// PlaceAuctionBid atomically validates and records a strictly higher bid.
func (h Handler) PlaceAuctionBid(w http.ResponseWriter, req *http.Request) {
	auctionID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(auctionID) {
		httpx.Error(w, 400, "invalid auction id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		AmountMinor int64 `json:"amount_minor"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.AmountMinor <= 0 {
		httpx.Error(w, 400, "invalid bid amount")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "auction unavailable")
		return
	}
	defer tx.Rollback()

	var minStart int64
	var endsAt time.Time
	var status string
	err = tx.QueryRowContext(req.Context(), `SELECT starting_bid_minor,ends_at,status FROM auction.listings
		WHERE id=$1::uuid FOR UPDATE`, auctionID).Scan(&minStart, &endsAt, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "auction not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "auction unavailable")
		return
	}
	if status != "active" || time.Now().UTC().After(endsAt) {
		httpx.Error(w, 409, "auction has ended")
		return
	}
	var highest int64
	_ = tx.QueryRowContext(req.Context(), `SELECT COALESCE(MAX(amount_minor),0) FROM auction.bids WHERE listing_id=$1::uuid`, auctionID).Scan(&highest)
	floor := minStart
	if highest >= floor {
		floor = highest + 1
	}
	if input.AmountMinor < floor {
		httpx.Error(w, 422, "bid must exceed current highest bid")
		return
	}
	var bidID string
	if err := tx.QueryRowContext(req.Context(), `INSERT INTO auction.bids(listing_id,bidder_id,amount_minor)
		VALUES($1::uuid,$2::uuid,$3) RETURNING id::text`, auctionID, user.ID, input.AmountMinor).Scan(&bidID); err != nil {
		httpx.Error(w, 503, "auction unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "auction unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"bid_id": bidID, "amount_minor": input.AmountMinor}})
}

// CreateSourcingOrder records a customer external sourcing request without exposing supplier URLs/costs.
func (h Handler) CreateSourcingOrder(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		ExternalItemID string `json:"external_item_id"`
		Title          string `json:"title"`
		Currency       string `json:"currency"`
		PriceMinor     int64  `json:"price_minor"`
		Quantity       int    `json:"quantity"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.ExternalItemID) == "" || strings.TrimSpace(input.Title) == "" ||
		len(input.Currency) != 3 || input.PriceMinor <= 0 || input.Quantity < 1 {
		httpx.Error(w, 400, "invalid sourcing order payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO sourcing.external_orders
		(customer_id,external_item_id,title,currency,quoted_total_minor,quantity,status)
		VALUES($1::uuid,$2,$3,$4,$5,$6,'pending') RETURNING id::text`,
		user.ID, strings.TrimSpace(input.ExternalItemID), strings.TrimSpace(input.Title),
		strings.ToUpper(input.Currency), input.PriceMinor*int64(input.Quantity), input.Quantity).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "sourcing unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "status": "pending"}})
}

// AdminSalesReport aggregates order volume and revenue by status and currency.
func (h Handler) AdminSalesReport(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT status,currency,count(*),COALESCE(SUM(total_minor),0)
		FROM commerce.orders WHERE deleted_at IS NULL GROUP BY status,currency ORDER BY status,currency`)
	if err != nil {
		httpx.Error(w, 503, "reports unavailable")
		return
	}
	defer rows.Close()
	type row struct {
		Status     string `json:"status"`
		Currency   string `json:"currency"`
		OrderCount int64  `json:"order_count"`
		TotalMinor int64  `json:"total_minor"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if rows.Scan(&r.Status, &r.Currency, &r.OrderCount, &r.TotalMinor) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
