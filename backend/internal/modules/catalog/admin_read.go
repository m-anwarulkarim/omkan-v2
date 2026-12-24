package catalog

import (
	"database/sql"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type AdminProductSummary struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Slug      string    `json:"slug"`
	Status    string    `json:"status"`
	Type      string    `json:"product_type"`
	ShopID    *string   `json:"shop_id"`
	CreatedAt time.Time `json:"created_at"`
}

func (h Handler) AdminProducts(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	status := strings.TrimSpace(req.URL.Query().Get("status"))
	if status != "" && status != "draft" && status != "pending" && status != "published" && status != "rejected" && status != "archived" {
		httpx.Error(w, 400, "invalid status")
		return
	}
	shopID := strings.TrimSpace(req.URL.Query().Get("shop_id"))
	if shopID != "" && !httpx.ValidUUID(shopID) {
		httpx.Error(w, 400, "invalid shop id")
		return
	}
	filter := ` FROM catalog.products p WHERE p.deleted_at IS NULL AND ($1::text='' OR p.status=$1)
		AND ($2::text='' OR p.shop_id=NULLIF($2,'')::uuid)`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, status, shopID).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT p.id::text,p.name,p.slug,p.status,p.product_type,p.shop_id::text,p.created_at`+filter+`
		ORDER BY p.created_at DESC,p.id DESC LIMIT $3 OFFSET $4`, status, shopID, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []AdminProductSummary{}
	for rows.Next() {
		var item AdminProductSummary
		var shop sql.NullString
		if err := rows.Scan(&item.ID, &item.Name, &item.Slug, &item.Status, &item.Type, &shop, &item.CreatedAt); err != nil {
			unavailable(w)
			return
		}
		if shop.Valid {
			item.ShopID = &shop.String
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) AdminProduct(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	var p struct {
		ID          string    `json:"id"`
		ShopID      *string   `json:"shop_id"`
		BrandID     *string   `json:"brand_id"`
		Name        string    `json:"name"`
		Slug        string    `json:"slug"`
		Description string    `json:"description"`
		Type        string    `json:"product_type"`
		Status      string    `json:"status"`
		CreatedAt   time.Time `json:"created_at"`
	}
	var shop, brand sql.NullString
	err := h.DB.QueryRowContext(req.Context(), `SELECT id::text,shop_id::text,brand_id::text,name,slug,
		COALESCE(description,''),product_type,status,created_at FROM catalog.products
		WHERE id=$1::uuid AND deleted_at IS NULL`, id).Scan(&p.ID, &shop, &brand, &p.Name, &p.Slug, &p.Description, &p.Type, &p.Status, &p.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if shop.Valid {
		p.ShopID = &shop.String
	}
	if brand.Valid {
		p.BrandID = &brand.String
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT v.id::text,v.sku,v.currency,v.price_minor,v.is_active,
		COALESCE(b.on_hand,0),COALESCE(b.reserved,0) FROM catalog.variants v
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
		Active     bool   `json:"is_active"`
		OnHand     int64  `json:"on_hand"`
		Reserved   int64  `json:"reserved"`
	}
	variants := []variant{}
	for rows.Next() {
		var v variant
		if err := rows.Scan(&v.ID, &v.SKU, &v.Currency, &v.PriceMinor, &v.Active, &v.OnHand, &v.Reserved); err != nil {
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

func (h Handler) SellerStockMovements(w http.ResponseWriter, req *http.Request) {
	h.stockMovements(w, req, true)
}

func (h Handler) AdminStockMovements(w http.ResponseWriter, req *http.Request) {
	h.stockMovements(w, req, false)
}

func (h Handler) stockMovements(w http.ResponseWriter, req *http.Request, sellerOnly bool) {
	id := chi.URLParam(req, "variantID")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid variant id")
		return
	}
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
	var allowed bool
	err := h.DB.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM catalog.variants v
		JOIN catalog.products p ON p.id=v.product_id
		LEFT JOIN sellers.shops sh ON sh.id=p.shop_id
		LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE v.id=$1::uuid AND p.deleted_at IS NULL AND
		($2::boolean=false OR (sp.user_id=$3::uuid AND sp.verification_status='approved' AND sh.status='active')))`, id, sellerOnly, user.ID).Scan(&allowed)
	if err != nil {
		unavailable(w)
		return
	}
	if !allowed {
		httpx.Error(w, 404, "variant not found")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM catalog.stock_movements WHERE variant_id=$1::uuid`, id).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,delta,reason,source_type,source_id,actor_id::text,occurred_at
		FROM catalog.stock_movements WHERE variant_id=$1::uuid
		ORDER BY occurred_at DESC,id DESC LIMIT $2 OFFSET $3`, id, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type movement struct {
		ID         string    `json:"id"`
		Delta      int64     `json:"delta"`
		Reason     string    `json:"reason"`
		SourceType string    `json:"source_type"`
		SourceID   string    `json:"source_id"`
		ActorID    *string   `json:"actor_id"`
		OccurredAt time.Time `json:"occurred_at"`
	}
	items := []movement{}
	for rows.Next() {
		var item movement
		var actor sql.NullString
		if err := rows.Scan(&item.ID, &item.Delta, &item.Reason, &item.SourceType, &item.SourceID, &actor, &item.OccurredAt); err != nil {
			unavailable(w)
			return
		}
		if actor.Valid {
			item.ActorID = &actor.String
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}
