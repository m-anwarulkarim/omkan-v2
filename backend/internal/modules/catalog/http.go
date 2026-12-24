package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Category struct {
	ID        string  `json:"id"`
	ParentID  *string `json:"parent_id"`
	Name      string  `json:"name"`
	Slug      string  `json:"slug"`
	SortOrder int     `json:"sort_order"`
}

type Brand struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Slug string `json:"slug"`
}

type Product struct {
	ID          string     `json:"id"`
	Name        string     `json:"name"`
	Slug        string     `json:"slug"`
	Description string     `json:"description"`
	ProductType string     `json:"product_type"`
	BrandID     *string    `json:"brand_id"`
	ShopID      *string    `json:"shop_id"`
	PriceMinor  *int64     `json:"price_minor"`
	Currency    *string    `json:"currency"`
	InStock     bool       `json:"in_stock"`
	PublishedAt *time.Time `json:"published_at"`
}

type Variant struct {
	ID           string          `json:"id"`
	SKU          string          `json:"sku"`
	Currency     string          `json:"currency"`
	PriceMinor   int64           `json:"price_minor"`
	Available    int64           `json:"available"`
	OptionValues json.RawMessage `json:"option_values"`
}

func (h Handler) Categories(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM catalog.categories WHERE status='active'`).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,parent_id::text,name,slug,sort_order FROM catalog.categories WHERE status='active' ORDER BY sort_order,name,id LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Category{}
	for rows.Next() {
		var item Category
		var parent sql.NullString
		if err := rows.Scan(&item.ID, &parent, &item.Name, &item.Slug, &item.SortOrder); err != nil {
			unavailable(w)
			return
		}
		if parent.Valid {
			item.ParentID = &parent.String
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) Brands(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM catalog.brands WHERE is_active`).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,name,slug FROM catalog.brands WHERE is_active ORDER BY name,id LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Brand{}
	for rows.Next() {
		var item Brand
		if err := rows.Scan(&item.ID, &item.Name, &item.Slug); err != nil {
			unavailable(w)
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

const productFilter = ` FROM catalog.products p WHERE p.status='published' AND p.deleted_at IS NULL
    AND ($1::text='' OR p.name ILIKE '%' || $1 || '%' ESCAPE '\')
    AND ($2::uuid IS NULL OR EXISTS (SELECT 1 FROM catalog.product_categories pc WHERE pc.product_id=p.id AND pc.category_id=$2::uuid))`

func (h Handler) Products(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	search := httpx.SearchTerm(req.URL.Query().Get("q"))
	var category any
	if raw := req.URL.Query().Get("category_id"); raw != "" {
		if !httpx.ValidUUID(raw) {
			httpx.Error(w, 400, "invalid category_id")
			return
		}
		category = raw
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+productFilter, search, category).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT p.id::text,p.name,p.slug,COALESCE(p.description,''),p.product_type,
        p.brand_id::text,p.shop_id::text,v.price_minor,v.currency,
        EXISTS(SELECT 1 FROM catalog.variants iv JOIN catalog.inventory_balances b ON b.variant_id=iv.id
            WHERE iv.product_id=p.id AND iv.is_active AND b.on_hand>b.reserved),p.published_at
        FROM catalog.products p
        LEFT JOIN LATERAL (SELECT price_minor,currency FROM catalog.variants WHERE product_id=p.id AND is_active ORDER BY price_minor,id LIMIT 1) v ON true
        WHERE p.status='published' AND p.deleted_at IS NULL
        AND ($1::text='' OR p.name ILIKE '%' || $1 || '%' ESCAPE '\')
        AND ($2::uuid IS NULL OR EXISTS (SELECT 1 FROM catalog.product_categories pc WHERE pc.product_id=p.id AND pc.category_id=$2::uuid))
        ORDER BY p.published_at DESC NULLS LAST,p.id DESC LIMIT $3 OFFSET $4`, search, category, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Product{}
	for rows.Next() {
		var p Product
		var brand, shop, currency sql.NullString
		var price sql.NullInt64
		var published sql.NullTime
		if err := rows.Scan(&p.ID, &p.Name, &p.Slug, &p.Description, &p.ProductType, &brand, &shop, &price, &currency, &p.InStock, &published); err != nil {
			unavailable(w)
			return
		}
		if brand.Valid {
			p.BrandID = &brand.String
		}
		if shop.Valid {
			p.ShopID = &shop.String
		}
		if price.Valid {
			p.PriceMinor = &price.Int64
		}
		if currency.Valid {
			p.Currency = &currency.String
		}
		if published.Valid {
			p.PublishedAt = &published.Time
		}
		items = append(items, p)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) Product(w http.ResponseWriter, req *http.Request) {
	slug := strings.TrimSpace(chi.URLParam(req, "slug"))
	if slug == "" || len(slug) > 200 {
		httpx.Error(w, 400, "invalid slug")
		return
	}
	var p Product
	var brand, shop sql.NullString
	var published sql.NullTime
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text,name,slug,COALESCE(description,''),product_type,brand_id::text,shop_id::text,published_at
        FROM catalog.products WHERE lower(slug)=lower($1) AND status='published' AND deleted_at IS NULL`, slug).
		Scan(&p.ID, &p.Name, &p.Slug, &p.Description, &p.ProductType, &brand, &shop, &published)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if brand.Valid {
		p.BrandID = &brand.String
	}
	if shop.Valid {
		p.ShopID = &shop.String
	}
	if published.Valid {
		p.PublishedAt = &published.Time
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT v.id::text,v.sku,v.currency,v.price_minor,
        COALESCE(b.on_hand-b.reserved,0),v.option_values
        FROM catalog.variants v LEFT JOIN catalog.inventory_balances b ON b.variant_id=v.id
        WHERE v.product_id=$1::uuid AND v.is_active ORDER BY v.price_minor,v.id`, p.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	variants := []Variant{}
	for rows.Next() {
		var v Variant
		if err := rows.Scan(&v.ID, &v.SKU, &v.Currency, &v.PriceMinor, &v.Available, &v.OptionValues); err != nil {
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

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "catalog unavailable") }
