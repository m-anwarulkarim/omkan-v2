package sellers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) sellerIDForUser(req *http.Request, userID string) (string, string, error) {
	var sellerID, shopID string
	err := h.DB.QueryRowContext(req.Context(), `SELECT sp.id::text, COALESCE(sh.id::text,'')
		FROM sellers.profiles sp
		LEFT JOIN sellers.shops sh ON sh.seller_id=sp.id AND sh.deleted_at IS NULL
		WHERE sp.user_id=$1::uuid LIMIT 1`, userID).Scan(&sellerID, &shopID)
	return sellerID, shopID, err
}

func (h Handler) Overview(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	sellerID, shopID, err := h.sellerIDForUser(req, user.ID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{
			"success": true,
			"data": map[string]any{
				"total_products": 0, "published_products": 0, "pending_products": 0,
				"total_orders": 0, "pending_orders": 0, "delivered_orders": 0,
				"gross_sales_minor": 0, "total_commission_minor": 0, "available_balance_minor": 0,
				"low_stock_count": 0,
			},
		})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var totalProducts, publishedProducts, pendingProducts, lowStock int64
	if shopID != "" {
		_ = h.DB.QueryRowContext(req.Context(), `SELECT count(*),
			count(*) FILTER (WHERE status='published'),
			count(*) FILTER (WHERE status IN ('draft','pending'))
			FROM catalog.products WHERE shop_id=$1::uuid AND deleted_at IS NULL`, shopID).
			Scan(&totalProducts, &publishedProducts, &pendingProducts)
		_ = h.DB.QueryRowContext(req.Context(), `SELECT count(*)
			FROM catalog.product_variants pv
			JOIN catalog.products p ON p.id=pv.product_id
			WHERE p.shop_id=$1::uuid AND p.deleted_at IS NULL AND pv.stock_qty <= 5`, shopID).
			Scan(&lowStock)
	}
	var totalOrders, pendingOrders, deliveredOrders int64
	if shopID != "" {
		_ = h.DB.QueryRowContext(req.Context(), `SELECT count(*),
			count(*) FILTER (WHERE status IN ('pending','confirmed','processing')),
			count(*) FILTER (WHERE status='delivered')
			FROM commerce.orders WHERE shop_id=$1::uuid`, shopID).
			Scan(&totalOrders, &pendingOrders, &deliveredOrders)
	}
	var grossSales, totalCommission, totalEarning, requestedPayout int64
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(gross_minor),0),
		COALESCE(SUM(commission_minor),0), COALESCE(SUM(seller_earning_minor),0)
		FROM sellers.commissions WHERE seller_id=$1::uuid`, sellerID).
		Scan(&grossSales, &totalCommission, &totalEarning)
	_ = h.DB.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(amount_minor),0)
		FROM sellers.payout_requests WHERE seller_id=$1::uuid AND status IN ('requested','approved','paid')`, sellerID).
		Scan(&requestedPayout)
	available := totalEarning - requestedPayout
	if available < 0 {
		available = 0
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"total_products":          totalProducts,
			"published_products":      publishedProducts,
			"pending_products":        pendingProducts,
			"total_orders":            totalOrders,
			"pending_orders":          pendingOrders,
			"delivered_orders":        deliveredOrders,
			"gross_sales_minor":       grossSales,
			"total_commission_minor":  totalCommission,
			"available_balance_minor": available,
			"low_stock_count":         lowStock,
		},
	})
}

func (h Handler) ListPayouts(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT pr.id::text, pr.amount_minor, pr.currency, pr.status, pr.requested_at, pr.approved_at
		FROM sellers.payout_requests pr
		JOIN sellers.profiles sp ON sp.id=pr.seller_id
		WHERE sp.user_id=$1::uuid ORDER BY pr.requested_at DESC LIMIT 100`, user.ID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string     `json:"id"`
		AmountMinor int64      `json:"amount_minor"`
		Currency    string     `json:"currency"`
		Status      string     `json:"status"`
		RequestedAt time.Time  `json:"requested_at"`
		ApprovedAt  *time.Time `json:"approved_at,omitempty"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		var approved sql.NullTime
		if rows.Scan(&r.ID, &r.AmountMinor, &r.Currency, &r.Status, &r.RequestedAt, &approved) == nil {
			if approved.Valid {
				r.ApprovedAt = &approved.Time
			}
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) ListPackages(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	pkgRows, err := h.DB.QueryContext(req.Context(), `SELECT id::text, code, name, currency, price_minor, duration_days, COALESCE(product_limit,0), is_active
		FROM sellers.packages WHERE is_active=true ORDER BY price_minor ASC`)
	if err != nil {
		unavailable(w)
		return
	}
	defer pkgRows.Close()
	type pkg struct {
		ID           string `json:"id"`
		Code         string `json:"code"`
		Name         string `json:"name"`
		Currency     string `json:"currency"`
		PriceMinor   int64  `json:"price_minor"`
		DurationDays int    `json:"duration_days"`
		ProductLimit int    `json:"product_limit"`
		IsActive     bool   `json:"is_active"`
	}
	packages := []pkg{}
	for pkgRows.Next() {
		var p pkg
		if pkgRows.Scan(&p.ID, &p.Code, &p.Name, &p.Currency, &p.PriceMinor, &p.DurationDays, &p.ProductLimit, &p.IsActive) == nil {
			packages = append(packages, p)
		}
	}

	subRows, err := h.DB.QueryContext(req.Context(), `SELECT s.id::text, p.name, s.starts_at, s.ends_at, s.status
		FROM sellers.subscriptions s
		JOIN sellers.packages p ON p.id=s.package_id
		JOIN sellers.profiles sp ON sp.id=s.seller_id
		WHERE sp.user_id=$1::uuid ORDER BY s.ends_at DESC LIMIT 20`, user.ID)
	type sub struct {
		ID          string    `json:"id"`
		PackageName string    `json:"package_name"`
		StartsAt    time.Time `json:"starts_at"`
		EndsAt      time.Time `json:"ends_at"`
		Status      string    `json:"status"`
	}
	subs := []sub{}
	if err == nil {
		defer subRows.Close()
		for subRows.Next() {
			var s sub
			if subRows.Scan(&s.ID, &s.PackageName, &s.StartsAt, &s.EndsAt, &s.Status) == nil {
				subs = append(subs, s)
			}
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"packages": packages, "subscriptions": subs}})
}

func (h Handler) PurchasePackage(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		PackageID string `json:"package_id"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.PackageID) {
		httpx.Error(w, 400, "valid package_id is required")
		return
	}
	sellerID, _, err := h.sellerIDForUser(req, user.ID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "seller profile not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var duration int
	if err := h.DB.QueryRowContext(req.Context(), `SELECT duration_days FROM sellers.packages WHERE id=$1::uuid AND is_active=true`, input.PackageID).Scan(&duration); err != nil {
		httpx.Error(w, 404, "package not found")
		return
	}
	var subID string
	if err := h.DB.QueryRowContext(req.Context(), `INSERT INTO sellers.subscriptions(seller_id, package_id, starts_at, ends_at, status)
		VALUES($1::uuid, $2::uuid, now(), now() + ($3 || ' days')::interval, 'active') RETURNING id::text`,
		sellerID, input.PackageID, duration).Scan(&subID); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": subID, "status": "active"}})
}

func (h Handler) ListReviews(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, shopID, err := h.sellerIDForUser(req, user.ID)
	if err != nil || shopID == "" {
		httpx.Write(w, 200, map[string]any{"success": true, "data": []any{}})
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT r.id::text, p.name, r.rating, COALESCE(r.body,''), r.status, r.created_at
		FROM catalog.reviews r
		JOIN catalog.products p ON p.id=r.product_id
		WHERE p.shop_id=$1::uuid ORDER BY r.created_at DESC LIMIT 100`, shopID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string    `json:"id"`
		ProductName string    `json:"product_name"`
		Rating      int       `json:"rating"`
		Body        string    `json:"body"`
		Status      string    `json:"status"`
		CreatedAt   time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		if rows.Scan(&r.ID, &r.ProductName, &r.Rating, &r.Body, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) ListQueries(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, shopID, err := h.sellerIDForUser(req, user.ID)
	if err != nil || shopID == "" {
		httpx.Write(w, 200, map[string]any{"success": true, "data": []any{}})
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT q.id::text, p.name, q.question, COALESCE(q.answer,''), q.status, q.created_at
		FROM catalog.product_queries q
		JOIN catalog.products p ON p.id=q.product_id
		WHERE p.shop_id=$1::uuid ORDER BY q.created_at DESC LIMIT 100`, shopID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string    `json:"id"`
		ProductName string    `json:"product_name"`
		Question    string    `json:"question"`
		Answer      string    `json:"answer"`
		Status      string    `json:"status"`
		CreatedAt   time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		if rows.Scan(&r.ID, &r.ProductName, &r.Question, &r.Answer, &r.Status, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) ListConversations(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, shopID, err := h.sellerIDForUser(req, user.ID)
	if err != nil || shopID == "" {
		httpx.Write(w, 200, map[string]any{"success": true, "data": []any{}})
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text, COALESCE(subject,'Customer Inquiry'), status, updated_at
		FROM support.conversations WHERE shop_id=$1::uuid ORDER BY updated_at DESC LIMIT 50`, shopID)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID        string    `json:"id"`
		Subject   string    `json:"subject"`
		Status    string    `json:"status"`
		UpdatedAt time.Time `json:"updated_at"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		if rows.Scan(&r.ID, &r.Subject, &r.Status, &r.UpdatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) ListMedia(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, shopID, _ := h.sellerIDForUser(req, user.ID)
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text, owner_type, storage_key, content_type, byte_size, created_at
		FROM media_assets
		WHERE (owner_id=$1 OR ($2<>'' AND owner_id=$2))
		ORDER BY created_at DESC LIMIT 100`, user.ID, strings.TrimSpace(shopID))
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type item struct {
		ID          string    `json:"id"`
		OwnerType   string    `json:"owner_type"`
		StorageKey  string    `json:"storage_key"`
		ContentType string    `json:"content_type"`
		ByteSize    int64     `json:"byte_size"`
		CreatedAt   time.Time `json:"created_at"`
	}
	items := []item{}
	for rows.Next() {
		var r item
		if rows.Scan(&r.ID, &r.OwnerType, &r.StorageKey, &r.ContentType, &r.ByteSize, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
