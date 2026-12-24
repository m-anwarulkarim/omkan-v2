package shipping

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type ProductRule struct {
	ProductID          string `json:"product_id"`
	Currency           string `json:"currency"`
	AmountMinor        int64  `json:"amount_minor"`
	MultiplyByQuantity bool   `json:"multiply_by_quantity"`
}

type productAccess struct {
	productType, status string
	ownerID             sql.NullString
	verification        sql.NullString
	shopStatus          sql.NullString
}

type queryRower interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}

func loadProduct(ctx context.Context, db queryRower, id string, lock bool) (productAccess, error) {
	query := `SELECT p.product_type,p.status,sp.user_id::text,sp.verification_status,sh.status
		FROM catalog.products p LEFT JOIN sellers.shops sh ON sh.id=p.shop_id
		LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE p.id=$1::uuid AND p.deleted_at IS NULL`
	if lock {
		query += ` FOR UPDATE OF p`
	}
	var a productAccess
	err := db.QueryRowContext(ctx, query, id).Scan(&a.productType, &a.status, &a.ownerID, &a.verification, &a.shopStatus)
	return a, err
}

func sellerAllowed(a productAccess, userID string) bool {
	return a.ownerID.Valid && a.ownerID.String == userID && a.verification.String == "approved" && a.shopStatus.String == "active"
}

func (h Handler) SellerGetProductRule(w http.ResponseWriter, req *http.Request) {
	h.getProductRule(w, req, true)
}
func (h Handler) AdminGetProductRule(w http.ResponseWriter, req *http.Request) {
	h.getProductRule(w, req, false)
}
func (h Handler) SellerPutProductRule(w http.ResponseWriter, req *http.Request) {
	h.putProductRule(w, req, true)
}
func (h Handler) AdminPutProductRule(w http.ResponseWriter, req *http.Request) {
	h.putProductRule(w, req, false)
}

func (h Handler) getProductRule(w http.ResponseWriter, req *http.Request, sellerOnly bool) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	access, err := loadProduct(req.Context(), h.DB, id, false)
	if errors.Is(err, sql.ErrNoRows) || (err == nil && sellerOnly && !sellerAllowed(access, user.ID)) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var rule ProductRule
	err = h.DB.QueryRowContext(req.Context(), `SELECT product_id::text,currency,amount_minor,multiply_by_quantity
		FROM shipping.product_rules WHERE product_id=$1::uuid`, id).Scan(&rule.ProductID, &rule.Currency, &rule.AmountMinor, &rule.MultiplyByQuantity)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"product_id": id, "configured": false}})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"configured": true, "rule": rule}})
}

func (h Handler) putProductRule(w http.ResponseWriter, req *http.Request, sellerOnly bool) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		AmountMinor        int64 `json:"amount_minor"`
		MultiplyByQuantity bool  `json:"multiply_by_quantity"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.AmountMinor < 0 || input.AmountMinor > 1_000_000_000_000 {
		httpx.Error(w, 400, "invalid shipping charge")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	access, err := loadProduct(req.Context(), tx, id, true)
	if errors.Is(err, sql.ErrNoRows) || (err == nil && sellerOnly && !sellerAllowed(access, user.ID)) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if access.productType != "physical" || (sellerOnly && access.status != "draft" && access.status != "rejected") {
		httpx.Error(w, 409, "product shipping cannot be edited")
		return
	}
	var currency sql.NullString
	var count int
	err = tx.QueryRowContext(req.Context(), `SELECT min(currency),count(DISTINCT currency)
		FROM catalog.variants WHERE product_id=$1::uuid AND is_active`, id).Scan(&currency, &count)
	if err != nil {
		unavailable(w)
		return
	}
	if !currency.Valid || count != 1 {
		httpx.Error(w, 409, "product needs active variants in one currency")
		return
	}
	_, err = tx.ExecContext(req.Context(), `INSERT INTO shipping.product_rules
		(product_id,currency,amount_minor,multiply_by_quantity,updated_by)
		VALUES($1::uuid,$2,$3,$4,$5::uuid)
		ON CONFLICT(product_id) DO UPDATE SET currency=EXCLUDED.currency,amount_minor=EXCLUDED.amount_minor,
		multiply_by_quantity=EXCLUDED.multiply_by_quantity,updated_by=EXCLUDED.updated_by,updated_at=now()`,
		id, currency.String, input.AmountMinor, input.MultiplyByQuantity, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	meta, _ := json.Marshal(map[string]any{"currency": currency.String, "amount_minor": input.AmountMinor, "multiply_by_quantity": input.MultiplyByQuantity})
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
		VALUES($1::uuid,'shipping.product_rule.updated','product',$2,$3::jsonb)`, user.ID, id, meta); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": ProductRule{
		ProductID: id, Currency: currency.String, AmountMinor: input.AmountMinor, MultiplyByQuantity: input.MultiplyByQuantity,
	}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "shipping unavailable") }
