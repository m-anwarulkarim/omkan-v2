package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

var productSlug = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)
var sellerSKU = regexp.MustCompile(`^[A-Z0-9][A-Z0-9._-]{1,99}$`)

type SellerProductInput struct {
	ShopID       string `json:"shop_id"`
	Name         string `json:"name"`
	Slug         string `json:"slug"`
	Description  string `json:"description"`
	CategoryID   string `json:"category_id"`
	BrandID      string `json:"brand_id"`
	SKU          string `json:"sku"`
	Currency     string `json:"currency"`
	PriceMinor   int64  `json:"price_minor"`
	InitialStock int64  `json:"initial_stock"`
}

func (h Handler) SellerProducts(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	status := strings.TrimSpace(req.URL.Query().Get("status"))
	if len(status) > 30 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	filter := ` FROM catalog.products p JOIN sellers.shops sh ON sh.id=p.shop_id
        JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE sp.user_id=$1::uuid AND sp.verification_status='approved' AND sh.status='active'
        AND p.deleted_at IS NULL AND ($2::text='' OR p.status=$2)`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, user.ID, status).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT p.id::text,p.name,p.slug,p.status,sh.id::text,p.created_at
        FROM catalog.products p JOIN sellers.shops sh ON sh.id=p.shop_id
        JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE sp.user_id=$1::uuid AND sp.verification_status='approved' AND sh.status='active'
        AND p.deleted_at IS NULL AND ($2::text='' OR p.status=$2)
        ORDER BY p.created_at DESC,p.id DESC LIMIT $3 OFFSET $4`, user.ID, status, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID        string    `json:"id"`
		Name      string    `json:"name"`
		Slug      string    `json:"slug"`
		Status    string    `json:"status"`
		ShopID    string    `json:"shop_id"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var p item
		if err := rows.Scan(&p.ID, &p.Name, &p.Slug, &p.Status, &p.ShopID, &p.CreatedAt); err != nil {
			unavailable(w)
			return
		}
		items = append(items, p)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) CreateSellerProduct(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 16<<10)
	var input SellerProductInput
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid product request")
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Slug = strings.ToLower(strings.TrimSpace(input.Slug))
	input.SKU = strings.ToUpper(strings.TrimSpace(input.SKU))
	input.Currency = strings.ToUpper(strings.TrimSpace(input.Currency))
	input.Description = strings.TrimSpace(input.Description)
	if !httpx.ValidUUID(input.ShopID) || utf8.RuneCountInString(input.Name) < 2 || utf8.RuneCountInString(input.Name) > 200 ||
		len(input.Slug) > 180 || !productSlug.MatchString(input.Slug) || !sellerSKU.MatchString(input.SKU) ||
		len(input.Currency) != 3 || input.PriceMinor < 0 || input.PriceMinor > 1_000_000_000_000 || input.InitialStock < 0 || input.InitialStock > 1_000_000_000 ||
		utf8.RuneCountInString(input.Description) > 10000 {
		httpx.Error(w, 400, "invalid product fields")
		return
	}
	if input.CategoryID != "" && !httpx.ValidUUID(input.CategoryID) {
		httpx.Error(w, 400, "invalid category id")
		return
	}
	if input.BrandID != "" && !httpx.ValidUUID(input.BrandID) {
		httpx.Error(w, 400, "invalid brand id")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var allowed bool
	err = tx.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM sellers.shops sh
        JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE sh.id=$1::uuid AND sp.user_id=$2::uuid AND sh.status='active' AND sp.verification_status='approved')`, input.ShopID, user.ID).Scan(&allowed)
	if err != nil {
		unavailable(w)
		return
	}
	if !allowed {
		httpx.Error(w, 403, "shop not available")
		return
	}
	if input.CategoryID != "" {
		if err := tx.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM catalog.categories WHERE id=$1::uuid AND status='active')`, input.CategoryID).Scan(&allowed); err != nil {
			unavailable(w)
			return
		}
		if !allowed {
			httpx.Error(w, 422, "category not available")
			return
		}
	}
	if input.BrandID != "" {
		if err := tx.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM catalog.brands WHERE id=$1::uuid AND is_active)`, input.BrandID).Scan(&allowed); err != nil {
			unavailable(w)
			return
		}
		if !allowed {
			httpx.Error(w, 422, "brand not available")
			return
		}
	}
	if err := tx.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM geo.currencies WHERE code=$1 AND is_active)`, input.Currency).Scan(&allowed); err != nil {
		unavailable(w)
		return
	}
	if !allowed {
		httpx.Error(w, 422, "currency not available")
		return
	}
	var brand any
	if input.BrandID != "" {
		brand = input.BrandID
	}
	var productID, variantID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO catalog.products(shop_id,brand_id,name,slug,description,product_type,status)
        VALUES($1::uuid,$2::uuid,$3,$4,$5,'physical','draft') RETURNING id::text`, input.ShopID, brand, input.Name, input.Slug, input.Description).Scan(&productID)
	if err != nil {
		productWriteError(w, err)
		return
	}
	if input.CategoryID != "" {
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO catalog.product_categories(product_id,category_id,is_primary)
            VALUES($1::uuid,$2::uuid,true)`, productID, input.CategoryID); err != nil {
			productWriteError(w, err)
			return
		}
	}
	err = tx.QueryRowContext(req.Context(), `INSERT INTO catalog.variants(product_id,sku,currency,price_minor)
        VALUES($1::uuid,$2,$3,$4) RETURNING id::text`, productID, input.SKU, input.Currency, input.PriceMinor).Scan(&variantID)
	if err != nil {
		productWriteError(w, err)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO catalog.inventory_balances(variant_id,on_hand)
        VALUES($1::uuid,$2)`, variantID, input.InitialStock); err != nil {
		productWriteError(w, err)
		return
	}
	if input.InitialStock > 0 {
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO catalog.stock_movements
            (variant_id,delta,reason,source_type,source_id,operation_key,actor_id)
            VALUES($1::uuid,$2,'initial stock','product',$3,$4,$5::uuid)`, variantID, input.InitialStock, productID, "product-initial:"+productID, user.ID); err != nil {
			productWriteError(w, err)
			return
		}
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]string{"id": productID, "variant_id": variantID, "status": "draft"}})
}

func (h Handler) SubmitSellerProduct(w http.ResponseWriter, req *http.Request) {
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
	var status string
	err := h.DB.QueryRowContext(req.Context(), `UPDATE catalog.products p SET status='pending',updated_at=now()
        FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE p.id=$1::uuid AND p.shop_id=sh.id AND sp.user_id=$2::uuid
        AND sp.verification_status='approved' AND sh.status='active'
        AND p.status IN ('draft','rejected') AND p.deleted_at IS NULL
        AND EXISTS(SELECT 1 FROM catalog.variants v WHERE v.product_id=p.id AND v.is_active)
        AND EXISTS(SELECT 1 FROM shipping.product_rules sr WHERE sr.product_id=p.id
            AND NOT EXISTS(SELECT 1 FROM catalog.variants sv WHERE sv.product_id=p.id
                AND sv.is_active AND sv.currency<>sr.currency))
        RETURNING p.status`, id, user.ID).Scan(&status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "product unavailable or already submitted")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": status}})
}

func productWriteError(w http.ResponseWriter, err error) {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		switch pgErr.Code {
		case "23505":
			httpx.Error(w, 409, "product slug or SKU already exists")
			return
		case "23503", "23514":
			httpx.Error(w, 422, "product references or values are invalid")
			return
		}
	}
	unavailable(w)
}
