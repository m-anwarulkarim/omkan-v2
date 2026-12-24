package loyalty

import (
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

// ConvertPointsToMinor converts club points to minor currency units using pointsPerUnit (e.g. 10 points = 100 minor = 1.00).
func ConvertPointsToMinor(points, pointsPerUnit int64) int64 {
	if points <= 0 || pointsPerUnit <= 0 {
		return 0
	}
	return (points * 100) / pointsPerUnit
}

func (h Handler) Wallet(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var balance int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(delta_minor),0)
		FROM loyalty.wallet_entries WHERE user_id=$1::uuid`, user.ID).Scan(&balance); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,currency,delta_minor,reason,source_domain,source_id,occurred_at
		FROM loyalty.wallet_entries WHERE user_id=$1::uuid ORDER BY occurred_at DESC LIMIT 50`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type entry struct {
		ID           string    `json:"id"`
		Currency     string    `json:"currency"`
		DeltaMinor   int64     `json:"delta_minor"`
		Reason       string    `json:"reason"`
		SourceDomain string    `json:"source_domain"`
		SourceID     string    `json:"source_id"`
		OccurredAt   time.Time `json:"occurred_at"`
	}
	entries := []entry{}
	for rows.Next() {
		var e entry
		if err := rows.Scan(&e.ID, &e.Currency, &e.DeltaMinor, &e.Reason, &e.SourceDomain, &e.SourceID, &e.OccurredAt); err != nil {
			unavailable(w)
			return
		}
		entries = append(entries, e)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"balance_minor": balance, "entries": entries}})
}

func (h Handler) ClubPoints(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var points int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(delta_points),0)
		FROM loyalty.point_entries WHERE user_id=$1::uuid AND (expires_at IS NULL OR expires_at > now())`, user.ID).Scan(&points); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,delta_points,reason,source_domain,source_id,occurred_at
		FROM loyalty.point_entries WHERE user_id=$1::uuid ORDER BY occurred_at DESC LIMIT 50`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type entry struct {
		ID           string    `json:"id"`
		DeltaPoints  int64     `json:"delta_points"`
		Reason       string    `json:"reason"`
		SourceDomain string    `json:"source_domain"`
		SourceID     string    `json:"source_id"`
		OccurredAt   time.Time `json:"occurred_at"`
	}
	entries := []entry{}
	for rows.Next() {
		var e entry
		if err := rows.Scan(&e.ID, &e.DeltaPoints, &e.Reason, &e.SourceDomain, &e.SourceID, &e.OccurredAt); err != nil {
			unavailable(w)
			return
		}
		entries = append(entries, e)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"points_balance": points, "entries": entries}})
}

// ConvertPoints atomically debits club points and credits the customer wallet.
func (h Handler) ConvertPoints(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Points   int64  `json:"points"`
		Currency string `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.Points <= 0 || len(input.Currency) != 3 {
		httpx.Error(w, 400, "invalid conversion request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var balance int64
	if err := tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(delta_points),0)
		FROM loyalty.point_entries WHERE user_id=$1::uuid AND (expires_at IS NULL OR expires_at > now())`, user.ID).Scan(&balance); err != nil {
		unavailable(w)
		return
	}
	if balance < input.Points {
		httpx.Error(w, 409, "insufficient club points")
		return
	}
	creditMinor := ConvertPointsToMinor(input.Points, 10)
	if creditMinor <= 0 {
		httpx.Error(w, 422, "points too small to convert")
		return
	}
	opKey := "club_convert:" + user.ID + ":" + strconv.FormatInt(time.Now().UnixNano(), 10)
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO loyalty.point_entries
		(user_id,delta_points,reason,source_domain,source_id,operation_key)
		VALUES($1::uuid,$2,'convert_to_wallet','loyalty',$1,$3)`, user.ID, -input.Points, opKey); err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO loyalty.wallet_entries
		(user_id,currency,delta_minor,reason,source_domain,source_id,operation_key)
		VALUES($1::uuid,$2,$3,'club_points_converted','loyalty',$1,$4)`, user.ID, input.Currency, creditMinor, opKey); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"points_converted": input.Points, "wallet_credit_minor": creditMinor}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "loyalty unavailable") }
