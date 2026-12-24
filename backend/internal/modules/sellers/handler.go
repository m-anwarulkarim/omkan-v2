package sellers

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

func (h Handler) GetShop(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var id, name, slug, status, verification string
	var desc sql.NullString
	err := h.DB.QueryRowContext(req.Context(), `SELECT sh.id::text,sh.name,sh.slug,sh.description,sh.status,sp.verification_status
		FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE sp.user_id=$1::uuid AND sh.deleted_at IS NULL LIMIT 1`, user.ID).
		Scan(&id, &name, &slug, &desc, &status, &verification)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "seller shop not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"id": id, "name": name, "slug": slug, "description": desc.String,
			"status": status, "verification_status": verification,
		},
	})
}

func (h Handler) UpdateShop(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Name        string `json:"name"`
		Description string `json:"description"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Name)) < 2 {
		httpx.Error(w, 400, "invalid shop payload")
		return
	}
	res, err := h.DB.ExecContext(req.Context(), `UPDATE sellers.shops sh
		SET name=$1, description=$2, updated_at=now()
		FROM sellers.profiles sp
		WHERE sh.seller_id=sp.id AND sp.user_id=$3::uuid AND sh.deleted_at IS NULL`,
		strings.TrimSpace(input.Name), strings.TrimSpace(input.Description), user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		httpx.Error(w, 404, "seller shop not found")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}

func (h Handler) Commissions(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT c.id::text,c.order_item_id::text,c.currency,c.gross_minor,c.commission_minor,c.seller_earning_minor,c.occurred_at
		FROM sellers.commissions c JOIN sellers.profiles sp ON sp.id=c.seller_id
		WHERE sp.user_id=$1::uuid ORDER BY c.occurred_at DESC LIMIT 100`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type row struct {
		ID                 string    `json:"id"`
		OrderItemID        string    `json:"order_item_id"`
		Currency           string    `json:"currency"`
		GrossMinor         int64     `json:"gross_minor"`
		CommissionMinor    int64     `json:"commission_minor"`
		SellerEarningMinor int64     `json:"seller_earning_minor"`
		OccurredAt         time.Time `json:"occurred_at"`
	}
	items := []row{}
	for rows.Next() {
		var r row
		if err := rows.Scan(&r.ID, &r.OrderItemID, &r.Currency, &r.GrossMinor, &r.CommissionMinor, &r.SellerEarningMinor, &r.OccurredAt); err != nil {
			unavailable(w)
			return
		}
		items = append(items, r)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) RequestPayout(w http.ResponseWriter, req *http.Request) {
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
		httpx.Error(w, 400, "invalid payout request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var sellerID string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM sellers.profiles
		WHERE user_id=$1::uuid AND verification_status='approved' FOR UPDATE`, user.ID).Scan(&sellerID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 403, "approved seller profile required")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var earned, requested int64
	if err := tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(seller_earning_minor),0)
		FROM sellers.commissions WHERE seller_id=$1::uuid AND currency=$2`, sellerID, strings.ToUpper(input.Currency)).Scan(&earned); err != nil {
		unavailable(w)
		return
	}
	if err := tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0)
		FROM sellers.payout_requests WHERE seller_id=$1::uuid AND currency=$2 AND status IN ('requested','approved','paid')`,
		sellerID, strings.ToUpper(input.Currency)).Scan(&requested); err != nil {
		unavailable(w)
		return
	}
	if earned-requested < input.AmountMinor {
		httpx.Error(w, 409, "insufficient available seller balance")
		return
	}
	var reqID string
	if err := tx.QueryRowContext(req.Context(), `INSERT INTO sellers.payout_requests(seller_id,amount_minor,currency)
		VALUES($1::uuid,$2,$3) RETURNING id::text`, sellerID, input.AmountMinor, strings.ToUpper(input.Currency)).Scan(&reqID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": reqID, "status": "requested"}})
}

func (h Handler) AdminDecidePayout(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid payout id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Decision string `json:"decision"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Decision != "approved" && input.Decision != "rejected") {
		httpx.Error(w, 400, "decision must be approved or rejected")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var recipientUserID, currency, status string
	var amountMinor int64
	err = tx.QueryRowContext(req.Context(), `SELECT sp.user_id::text,pr.amount_minor,pr.currency,pr.status
		FROM sellers.payout_requests pr JOIN sellers.profiles sp ON sp.id=pr.seller_id
		WHERE pr.id=$1::uuid FOR UPDATE OF pr`, id).Scan(&recipientUserID, &amountMinor, &currency, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "payout request not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if status != "requested" {
		httpx.Error(w, 409, "payout request already decided")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE sellers.payout_requests
		SET status=$1, approved_at=now(), approved_by=$2::uuid WHERE id=$3::uuid`, input.Decision, user.ID, id); err != nil {
		unavailable(w)
		return
	}
	if input.Decision == "approved" {
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO payments.disbursements
			(source_domain,source_request_id,recipient_user_id,amount_minor,currency,status,approved_by)
			VALUES('seller_payout',$1::uuid,$2::uuid,$3,$4,'pending',$5::uuid)
			ON CONFLICT (source_domain,source_request_id) DO NOTHING`,
			id, recipientUserID, amountMinor, currency, user.ID); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id, "status": input.Decision}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "sellers unavailable") }
