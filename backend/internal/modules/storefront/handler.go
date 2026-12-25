package storefront

import (
	"context"
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

func (h Handler) Home(w http.ResponseWriter, req *http.Request) {
	ctx := req.Context()

	settings := h.loadSettings(ctx)
	result := map[string]any{
		"success":  true,
		"settings": settings,
	}

	if settingEnabled(settings, "enable_featured_categories") {
		result["featured_categories"] = h.featuredCategories(ctx)
	}
	if settingEnabled(settings, "enable_flash_deal") {
		result["flash_deal"] = h.activeFlashDeal(ctx)
	}
	result["todays_deal_products"] = h.productsByTag(ctx, "todays_deal", 20)
	result["featured_products"] = h.productsByTag(ctx, "featured", 20)
	result["best_selling_products"] = h.bestSellingProducts(ctx, 12)
	result["new_products"] = h.newProducts(ctx, 12)
	result["top_sellers"] = h.topSellers(ctx, 12)
	result["top_brands"] = h.topBrands(ctx, 20)
	result["banners"] = h.bannersByPlacement(ctx)
	if settingEnabled(settings, "enable_coupon_section") || settingEnabled(settings, "coupon_system") {
		result["coupons"] = h.activeCoupons(ctx, 10)
	}
	result["classified_products"] = h.classifiedProducts(ctx, 8)
	result["preorder_products"] = h.preorderProducts(ctx, 12)
	result["auction_products"] = h.auctionProducts(ctx, 12)
	result["category_wise_products"] = h.categoryWiseProducts(ctx, 5)
	result["slider_images"] = h.sliderImages(ctx)

	httpx.Write(w, 200, result)
}

func (h Handler) loadSettings(ctx context.Context) map[string]string {
	out := map[string]string{}
	rows, err := h.DB.QueryContext(ctx, `SELECT key, value FROM content.settings WHERE key LIKE 'enable_%'
		OR key LIKE 'home_%' OR key LIKE 'slider_%' OR key LIKE 'flash_deal_%'
		OR key LIKE 'todays_deal_%' OR key LIKE 'cupon_%' OR key LIKE 'classified_%'
		OR key LIKE 'vendor_%' OR key LIKE 'top_%' OR key = 'coupon_system'
		ORDER BY key LIMIT 200`)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var k string
		var v sql.NullString
		if rows.Scan(&k, &v) == nil && v.Valid {
			out[k] = v.String
		}
	}
	sysRows, err := h.DB.QueryContext(ctx, `SELECT key, value #>> '{}' FROM system_settings
		WHERE key LIKE 'home.%' OR key LIKE 'storefront.%' LIMIT 200`)
	if err != nil {
		return out
	}
	defer sysRows.Close()
	for sysRows.Next() {
		var k, v string
		if sysRows.Scan(&k, &v) == nil {
			out[k] = v
		}
	}
	return out
}

func settingEnabled(settings map[string]string, key string) bool {
	v, ok := settings[key]
	return ok && (v == "1" || strings.EqualFold(v, "true"))
}

type sliderImage struct {
	ImageURL string  `json:"image_url"`
	LinkURL  *string `json:"link_url"`
	Sort     int     `json:"sort"`
}

func (h Handler) sliderImages(ctx context.Context) []sliderImage {
	out := []sliderImage{}
	rows, err := h.DB.QueryContext(ctx, `SELECT ma.storage_key, mb.target_url, mb.sort_order
		FROM marketing.banners mb
		JOIN media_assets ma ON ma.id = mb.asset_id
		WHERE mb.placement = 'home_slider' AND mb.is_active
		AND (mb.starts_at IS NULL OR mb.starts_at <= now())
		AND (mb.ends_at IS NULL OR mb.ends_at > now())
		ORDER BY mb.sort_order, mb.created_at DESC LIMIT 10`)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var s sliderImage
		var link sql.NullString
		if rows.Scan(&s.ImageURL, &link, &s.Sort) == nil {
			if link.Valid {
				s.LinkURL = &link.String
			}
			out = append(out, s)
		}
	}
	return out
}

type featuredCategory struct {
	ID       string  `json:"id"`
	Name     string  `json:"name"`
	Slug     string  `json:"slug"`
	ImageURL *string `json:"image_url"`
}

func (h Handler) featuredCategories(ctx context.Context) []featuredCategory {
	out := []featuredCategory{}
	rows, err := h.DB.QueryContext(ctx, `SELECT cc.id::text, cc.name, cc.slug, ma.storage_key
		FROM content.home_categories hc
		JOIN catalog.categories cc ON cc.id = hc.category_id
		LEFT JOIN media_assets ma ON ma.id = cc.icon_asset_id
		WHERE hc.is_active AND cc.status = 'active'
		ORDER BY cc.sort_order, cc.name LIMIT 20`)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var c featuredCategory
		var img sql.NullString
		if rows.Scan(&c.ID, &c.Name, &c.Slug, &img) == nil {
			if img.Valid {
				c.ImageURL = &img.String
			}
			out = append(out, c)
		}
	}
	return out
}

type flashDealResponse struct {
	ID       string         `json:"id"`
	Title    string         `json:"title"`
	StartsAt time.Time      `json:"starts_at"`
	EndsAt   time.Time      `json:"ends_at"`
	Banner   *string        `json:"banner_url"`
	BgColor  *string        `json:"bg_color"`
	Products []flashProduct `json:"products"`
}

type flashProduct struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Slug          string   `json:"slug"`
	Thumbnail     *string  `json:"thumbnail_url"`
	PriceMinor    int64    `json:"price_minor"`
	DiscountType  string   `json:"discount_type"`
	DiscountMinor *int64   `json:"discount_minor"`
	DiscountPct   *float64 `json:"discount_percent"`
	Currency      string   `json:"currency"`
}

func (h Handler) activeFlashDeal(ctx context.Context) *flashDealResponse {
	var fd flashDealResponse
	var banner sql.NullString
	err := h.DB.QueryRowContext(ctx, `SELECT fd.id::text, fd.title, fd.starts_at, fd.ends_at, ma.storage_key
		FROM marketing.flash_deals fd
		LEFT JOIN media_assets ma ON ma.id = fd.banner_asset_id
		WHERE fd.status = 'active' AND fd.ends_at > now() AND fd.starts_at <= now()
		ORDER BY fd.ends_at ASC LIMIT 1`).Scan(&fd.ID, &fd.Title, &fd.StartsAt, &fd.EndsAt, &banner)
	if err != nil {
		return nil
	}
	if banner.Valid {
		fd.Banner = &banner.String
	}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), fdp.discount_type, fdp.discount_minor, fdp.discount_percent,
		COALESCE(fdp.currency, v.currency, 'BDT')
		FROM marketing.flash_deal_products fdp
		JOIN catalog.products p ON p.id = fdp.product_id AND p.status = 'published' AND p.deleted_at IS NULL
		LEFT JOIN LATERAL (SELECT price_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		WHERE fdp.flash_deal_id = $1::uuid
		LIMIT 20`, fd.ID)
	if err != nil {
		fd.Products = []flashProduct{}
		return &fd
	}
	defer rows.Close()
	for rows.Next() {
		var fp flashProduct
		var thumb sql.NullString
		var dm sql.NullInt64
		var dp sql.NullFloat64
		if rows.Scan(&fp.ID, &fp.Name, &fp.Slug, &thumb, &fp.PriceMinor, &fp.DiscountType, &dm, &dp, &fp.Currency) == nil {
			if thumb.Valid {
				fp.Thumbnail = &thumb.String
			}
			if dm.Valid {
				fp.DiscountMinor = &dm.Int64
			}
			if dp.Valid {
				fp.DiscountPct = &dp.Float64
			}
			fd.Products = append(fd.Products, fp)
		}
	}
	if fd.Products == nil {
		fd.Products = []flashProduct{}
	}
	return &fd
}

type productCard struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Slug          string   `json:"slug"`
	Thumbnail     *string  `json:"thumbnail_url"`
	PriceMinor    int64    `json:"price_minor"`
	OldPriceMinor *int64   `json:"old_price_minor"`
	Currency      string   `json:"currency"`
	ShopName      *string  `json:"shop_name"`
	Rating        *float64 `json:"rating"`
	ReviewCount   int      `json:"review_count"`
}

func (h Handler) productsByTag(ctx context.Context, tag string, limit int) []productCard {
	out := []productCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
		sh.name, rs.avg_rating, rs.review_count
		FROM catalog.products p
		LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
		LEFT JOIN LATERAL (SELECT avg(rating)::numeric(3,2) as avg_rating, count(*)::int as review_count FROM support.reviews WHERE entity_type = 'product' AND entity_id = p.id::text AND status = 'approved') rs ON true
		WHERE p.status = 'published' AND p.deleted_at IS NULL
		AND EXISTS (SELECT 1 FROM catalog.product_tags pt WHERE pt.product_id = p.id AND pt.tag = $1)
		ORDER BY p.published_at DESC NULLS LAST LIMIT $2`, tag, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	out = scanProductCards(rows)
	return out
}

func (h Handler) bestSellingProducts(ctx context.Context, limit int) []productCard {
	out := []productCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
		sh.name, rs.avg_rating, rs.review_count
		FROM catalog.products p
		LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
		LEFT JOIN LATERAL (SELECT avg(rating)::numeric(3,2) as avg_rating, count(*)::int as review_count FROM support.reviews WHERE entity_type = 'product' AND entity_id = p.id::text AND status = 'approved') rs ON true
		WHERE p.status = 'published' AND p.deleted_at IS NULL
		ORDER BY (SELECT COALESCE(SUM(oi.quantity), 0) FROM commerce.order_items oi
			JOIN commerce.order_groups og ON og.id = oi.order_group_id
			WHERE oi.product_id = p.id AND og.status NOT IN ('cancelled','refunded')) DESC, p.published_at DESC NULLS LAST
		LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	out = scanProductCards(rows)
	return out
}

func (h Handler) newProducts(ctx context.Context, limit int) []productCard {
	out := []productCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
		sh.name, rs.avg_rating, rs.review_count
		FROM catalog.products p
		LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
		LEFT JOIN LATERAL (SELECT avg(rating)::numeric(3,2) as avg_rating, count(*)::int as review_count FROM support.reviews WHERE entity_type = 'product' AND entity_id = p.id::text AND status = 'approved') rs ON true
		WHERE p.status = 'published' AND p.deleted_at IS NULL
		ORDER BY p.published_at DESC NULLS LAST LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	out = scanProductCards(rows)
	return out
}

func scanProductCards(rows *sql.Rows) []productCard {
	out := []productCard{}
	for rows.Next() {
		var pc productCard
		var thumb, shop sql.NullString
		var oldPrice sql.NullInt64
		var rating sql.NullFloat64
		var reviewCount sql.NullInt64
		if rows.Scan(&pc.ID, &pc.Name, &pc.Slug, &thumb, &pc.PriceMinor, &oldPrice, &pc.Currency, &shop, &rating, &reviewCount) == nil {
			if thumb.Valid {
				pc.Thumbnail = &thumb.String
			}
			if oldPrice.Valid && oldPrice.Int64 > pc.PriceMinor {
				pc.OldPriceMinor = &oldPrice.Int64
			}
			if shop.Valid {
				pc.ShopName = &shop.String
			}
			if rating.Valid {
				pc.Rating = &rating.Float64
			}
			if reviewCount.Valid {
				pc.ReviewCount = int(reviewCount.Int64)
			}
			out = append(out, pc)
		}
	}
	return out
}

type sellerCard struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Slug        string   `json:"slug"`
	LogoURL     *string  `json:"logo_url"`
	Rating      *float64 `json:"rating"`
	ReviewCount int      `json:"review_count"`
}

func (h Handler) topSellers(ctx context.Context, limit int) []sellerCard {
	out := []sellerCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT sh.id::text, sh.name, sh.slug, ma.storage_key,
		rs.avg_rating, rs.review_count
		FROM sellers.shops sh
		LEFT JOIN media_assets ma ON ma.id = sh.logo_asset_id
		LEFT JOIN LATERAL (SELECT avg(rating)::numeric(3,2) as avg_rating, count(*)::int as review_count
			FROM support.reviews WHERE entity_type = 'shop' AND entity_id = sh.id::text AND status = 'approved') rs ON true
		WHERE sh.status = 'approved' AND sh.deleted_at IS NULL
		ORDER BY rs.review_count DESC NULLS LAST, sh.created_at DESC LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var s sellerCard
		var logo sql.NullString
		var rating sql.NullFloat64
		var rc sql.NullInt64
		if rows.Scan(&s.ID, &s.Name, &s.Slug, &logo, &rating, &rc) == nil {
			if logo.Valid {
				s.LogoURL = &logo.String
			}
			if rating.Valid {
				s.Rating = &rating.Float64
			}
			if rc.Valid {
				s.ReviewCount = int(rc.Int64)
			}
			out = append(out, s)
		}
	}
	return out
}

type brandCard struct {
	ID      string  `json:"id"`
	Name    string  `json:"name"`
	Slug    string  `json:"slug"`
	LogoURL *string `json:"logo_url"`
}

func (h Handler) topBrands(ctx context.Context, limit int) []brandCard {
	out := []brandCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT b.id::text, b.name, b.slug, ma.storage_key
		FROM catalog.brands b
		LEFT JOIN media_assets ma ON ma.id = b.logo_asset_id
		WHERE b.is_active
		ORDER BY (SELECT count(*) FROM catalog.products p WHERE p.brand_id = b.id AND p.status = 'published' AND p.deleted_at IS NULL) DESC, b.name
		LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var bc brandCard
		var logo sql.NullString
		if rows.Scan(&bc.ID, &bc.Name, &bc.Slug, &logo) == nil {
			if logo.Valid {
				bc.LogoURL = &logo.String
			}
			out = append(out, bc)
		}
	}
	return out
}

type bannerItem struct {
	ID        string  `json:"id"`
	Title     *string `json:"title"`
	ImageURL  string  `json:"image_url"`
	TargetURL *string `json:"target_url"`
	Sort      int     `json:"sort"`
}

func (h Handler) bannersByPlacement(ctx context.Context) map[string][]bannerItem {
	out := map[string][]bannerItem{}
	rows, err := h.DB.QueryContext(ctx, `SELECT mb.id::text, mb.placement, mb.title, ma.storage_key, mb.target_url, mb.sort_order
		FROM marketing.banners mb
		JOIN media_assets ma ON ma.id = mb.asset_id
		WHERE mb.is_active
		AND (mb.starts_at IS NULL OR mb.starts_at <= now())
		AND (mb.ends_at IS NULL OR mb.ends_at > now())
		ORDER BY mb.sort_order, mb.created_at DESC LIMIT 50`)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var b bannerItem
		var placement string
		var title, target sql.NullString
		if rows.Scan(&b.ID, &placement, &title, &b.ImageURL, &target, &b.Sort) == nil {
			if title.Valid {
				b.Title = &title.String
			}
			if target.Valid {
				b.TargetURL = &target.String
			}
			out[placement] = append(out[placement], b)
		}
	}
	return out
}

type couponCard struct {
	ID           string     `json:"id"`
	Code         string     `json:"code"`
	DiscountType string     `json:"discount_type"`
	Amount       *int64     `json:"amount_minor"`
	Percent      *float64   `json:"percent"`
	MinSpend     *int64     `json:"min_spend_minor"`
	ExpiresAt    *time.Time `json:"expires_at"`
}

func (h Handler) activeCoupons(ctx context.Context, limit int) []couponCard {
	out := []couponCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT id::text, code, discount_type,
		CASE WHEN discount_type = 'fixed' THEN amount_minor END,
		CASE WHEN discount_type = 'percent' THEN discount_percent END,
		min_spend_minor, expires_at
		FROM marketing.coupons
		WHERE status = 'active' AND (expires_at IS NULL OR expires_at > now())
		ORDER BY created_at DESC LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var c couponCard
		var amt sql.NullInt64
		var pct sql.NullFloat64
		var ms sql.NullInt64
		var exp sql.NullTime
		if rows.Scan(&c.ID, &c.Code, &c.DiscountType, &amt, &pct, &ms, &exp) == nil {
			if amt.Valid {
				c.Amount = &amt.Int64
			}
			if pct.Valid {
				c.Percent = &pct.Float64
			}
			if ms.Valid {
				c.MinSpend = &ms.Int64
			}
			if exp.Valid {
				c.ExpiresAt = &exp.Time
			}
			out = append(out, c)
		}
	}
	return out
}

type classifiedCard struct {
	ID         string  `json:"id"`
	Name       string  `json:"name"`
	Slug       string  `json:"slug"`
	Thumbnail  *string `json:"thumbnail_url"`
	PriceMinor int64   `json:"price_minor"`
	Currency   string  `json:"currency"`
	Condition  string  `json:"condition"`
	SellerName *string `json:"seller_name"`
}

func (h Handler) classifiedProducts(ctx context.Context, limit int) []classifiedCard {
	out := []classifiedCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT cp.id::text, cp.name, cp.slug, ma.storage_key,
		COALESCE(cp.price_minor, 0), COALESCE(cp.currency, 'BDT'), COALESCE(cp.condition, 'used'),
		u.name
		FROM catalog.classified_products cp
		LEFT JOIN media_assets ma ON ma.id = cp.thumbnail_asset_id
		LEFT JOIN identity.users u ON u.id = cp.user_id
		WHERE cp.status = 'published'
		ORDER BY cp.created_at DESC LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	for rows.Next() {
		var c classifiedCard
		var thumb, seller sql.NullString
		if rows.Scan(&c.ID, &c.Name, &c.Slug, &thumb, &c.PriceMinor, &c.Currency, &c.Condition, &seller) == nil {
			if thumb.Valid {
				c.Thumbnail = &thumb.String
			}
			if seller.Valid {
				c.SellerName = &seller.String
			}
			out = append(out, c)
		}
	}
	return out
}

func (h Handler) preorderProducts(ctx context.Context, limit int) []productCard {
	out := []productCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
		sh.name, NULL::numeric, 0
		FROM catalog.products p
		JOIN catalog.preorder_configs pc ON pc.product_id = p.id AND pc.is_active
		LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
		WHERE p.status = 'published' AND p.deleted_at IS NULL
		ORDER BY p.published_at DESC NULLS LAST LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	out = scanProductCards(rows)
	return out
}

func (h Handler) auctionProducts(ctx context.Context, limit int) []productCard {
	out := []productCard{}
	rows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
		COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
		sh.name, NULL::numeric, 0
		FROM catalog.products p
		JOIN catalog.auction_configs ac ON ac.product_id = p.id AND ac.status = 'active' AND ac.ends_at > now()
		LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
		LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
		LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
		WHERE p.status = 'published' AND p.deleted_at IS NULL
		ORDER BY ac.ends_at ASC LIMIT $1`, limit)
	if err != nil {
		return out
	}
	defer rows.Close()
	out = scanProductCards(rows)
	return out
}

type categoryProducts struct {
	CategoryID   string        `json:"category_id"`
	CategoryName string        `json:"category_name"`
	CategorySlug string        `json:"category_slug"`
	Products     []productCard `json:"products"`
}

func (h Handler) categoryWiseProducts(ctx context.Context, categoryLimit int) []categoryProducts {
	out := []categoryProducts{}
	catRows, err := h.DB.QueryContext(ctx, `SELECT cc.id::text, cc.name, cc.slug
		FROM content.home_categories hc
		JOIN catalog.categories cc ON cc.id = hc.category_id
		WHERE hc.is_active AND cc.status = 'active'
		ORDER BY cc.sort_order, cc.name LIMIT $1`, categoryLimit)
	if err != nil {
		return out
	}
	defer catRows.Close()
	type catRow struct{ id, name, slug string }
	cats := []catRow{}
	for catRows.Next() {
		var c catRow
		if catRows.Scan(&c.id, &c.name, &c.slug) == nil {
			cats = append(cats, c)
		}
	}
	for _, c := range cats {
		pRows, err := h.DB.QueryContext(ctx, `SELECT p.id::text, p.name, p.slug, tma.storage_key,
			COALESCE(v.price_minor, 0), v.compare_at_minor, COALESCE(v.currency, 'BDT'),
			sh.name, rs.avg_rating, rs.review_count
			FROM catalog.products p
			JOIN catalog.product_categories pcat ON pcat.product_id = p.id AND pcat.category_id = $1::uuid
			LEFT JOIN LATERAL (SELECT price_minor, compare_at_minor, currency FROM catalog.variants WHERE product_id = p.id AND is_active ORDER BY price_minor LIMIT 1) v ON true
			LEFT JOIN LATERAL (SELECT ma.storage_key FROM catalog.product_media pm JOIN media_assets ma ON ma.id = pm.asset_id WHERE pm.product_id = p.id ORDER BY pm.sort_order LIMIT 1) tma ON true
			LEFT JOIN sellers.shops sh ON sh.id = p.shop_id AND sh.deleted_at IS NULL
			LEFT JOIN LATERAL (SELECT avg(rating)::numeric(3,2) as avg_rating, count(*)::int as review_count FROM support.reviews WHERE entity_type = 'product' AND entity_id = p.id::text AND status = 'approved') rs ON true
			WHERE p.status = 'published' AND p.deleted_at IS NULL
			ORDER BY p.published_at DESC NULLS LAST LIMIT 8`, c.id)
		if err != nil {
			continue
		}
		products := scanProductCards(pRows)
		pRows.Close()
		if len(products) > 0 {
			out = append(out, categoryProducts{
				CategoryID:   c.id,
				CategoryName: c.name,
				CategorySlug: c.slug,
				Products:     products,
			})
		}
	}
	return out
}

func (h Handler) AdminGetHomeSettings(w http.ResponseWriter, req *http.Request) {
	httpx.Write(w, 200, map[string]any{"success": true, "settings": h.loadSettings(req.Context())})
}

func (h Handler) AdminUpdateHomeSettings(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 32<<10)
	var input map[string]any
	if json.NewDecoder(req.Body).Decode(&input) != nil {
		httpx.Error(w, 400, "invalid JSON body")
		return
	}
	for k, v := range input {
		k = strings.TrimSpace(k)
		if len(k) < 2 {
			continue
		}
		val := settingValueToString(v)
		_, _ = h.DB.ExecContext(req.Context(),
			`INSERT INTO content.settings (key, value, updated_at) VALUES ($1, $2, now())
			ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, k, val)
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}

// settingValueToString stores plain text for strings (no surrounding JSON
// quotes) so values like hex colors round-trip unchanged into content.settings,
// while still accepting booleans and numbers from a JSON request body.
func settingValueToString(v any) string {
	switch t := v.(type) {
	case string:
		return t
	case bool:
		if t {
			return "1"
		}
		return "0"
	case float64:
		if t == float64(int64(t)) {
			return strconv.FormatInt(int64(t), 10)
		}
		return strconv.FormatFloat(t, 'f', -1, 64)
	case nil:
		return ""
	default:
		b, _ := json.Marshal(v)
		return string(b)
	}
}
