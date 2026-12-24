package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) SellerProduct(w http.ResponseWriter, req *http.Request) {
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
	var p struct {
		ID          string `json:"id"`
		ShopID      string `json:"shop_id"`
		Name        string `json:"name"`
		Slug        string `json:"slug"`
		Description string `json:"description"`
		Status      string `json:"status"`
	}
	err := h.DB.QueryRowContext(req.Context(), `SELECT p.id::text,p.shop_id::text,p.name,p.slug,COALESCE(p.description,''),p.status
        FROM catalog.products p JOIN sellers.shops sh ON sh.id=p.shop_id
        JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE p.id=$1::uuid AND sp.user_id=$2::uuid AND p.deleted_at IS NULL
        AND sp.verification_status='approved' AND sh.status='active'`, id, user.ID).
		Scan(&p.ID, &p.ShopID, &p.Name, &p.Slug, &p.Description, &p.Status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT v.id::text,v.sku,v.currency,v.price_minor,
        COALESCE(b.on_hand,0),COALESCE(b.reserved,0),v.is_active FROM catalog.variants v
        LEFT JOIN catalog.inventory_balances b ON b.variant_id=v.id
        WHERE v.product_id=$1::uuid ORDER BY v.created_at,v.id`, id)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type variant struct {
		ID         string `json:"id"`
		SKU        string `json:"sku"`
		Currency   string `json:"currency"`
		PriceMinor int64  `json:"price_minor"`
		OnHand     int64  `json:"on_hand"`
		Reserved   int64  `json:"reserved"`
		Active     bool   `json:"active"`
	}
	variants := []variant{}
	for rows.Next() {
		var v variant
		if err := rows.Scan(&v.ID, &v.SKU, &v.Currency, &v.PriceMinor, &v.OnHand, &v.Reserved, &v.Active); err != nil {
			unavailable(w)
			return
		}
		variants = append(variants, v)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"product": p, "variants": variants}})
}

func (h Handler) UpdateSellerProduct(w http.ResponseWriter, req *http.Request) {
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
	req.Body = http.MaxBytesReader(w, req.Body, 16<<10)
	var input struct {
		Name        string `json:"name"`
		Description string `json:"description"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid product details")
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Description = strings.TrimSpace(input.Description)
	if utf8.RuneCountInString(input.Name) < 2 || utf8.RuneCountInString(input.Name) > 200 || utf8.RuneCountInString(input.Description) > 10000 {
		httpx.Error(w, 400, "invalid name or description")
		return
	}
	var name, status string
	err := h.DB.QueryRowContext(req.Context(), `UPDATE catalog.products p SET name=$1,description=$2,updated_at=now()
        FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE p.id=$3::uuid AND p.shop_id=sh.id AND sp.user_id=$4::uuid
        AND p.status IN ('draft','rejected') AND p.deleted_at IS NULL
        AND sh.status='active' AND sp.verification_status='approved' RETURNING p.name,p.status`, input.Name, input.Description, id, user.ID).Scan(&name, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "product cannot be edited")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "name": name, "status": status}})
}

func (h Handler) DeleteSellerProduct(w http.ResponseWriter, req *http.Request) {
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
	result, err := h.DB.ExecContext(req.Context(), `UPDATE catalog.products p SET deleted_at=now(),updated_at=now()
        FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE p.id=$1::uuid AND p.shop_id=sh.id AND sp.user_id=$2::uuid
        AND p.status IN ('draft','rejected') AND p.deleted_at IS NULL
        AND sh.status='active' AND sp.verification_status='approved'`, id, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	n, _ := result.RowsAffected()
	if n == 0 {
		httpx.Error(w, 409, "product cannot be deleted")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) UpdateSellerVariantPrice(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "variantID")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid variant id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		PriceMinor int64 `json:"price_minor"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.PriceMinor < 0 || input.PriceMinor > 1_000_000_000_000 {
		httpx.Error(w, 400, "invalid price")
		return
	}
	var price int64
	err := h.DB.QueryRowContext(req.Context(), `UPDATE catalog.variants v SET price_minor=$1,updated_at=now()
        FROM catalog.products p JOIN sellers.shops sh ON sh.id=p.shop_id
        JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE v.id=$2::uuid AND v.product_id=p.id AND sp.user_id=$3::uuid
        AND p.status IN ('draft','rejected') AND p.deleted_at IS NULL
        AND sh.status='active' AND sp.verification_status='approved' RETURNING v.price_minor`, input.PriceMinor, id, user.ID).Scan(&price)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "variant price cannot be edited")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"variant_id": id, "price_minor": price}})
}
