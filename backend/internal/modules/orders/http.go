package orders

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct {
	DB       *sql.DB
	Location *time.Location
}

type Order struct {
	ID                string    `json:"id"`
	OrderNumber       string    `json:"order_number"`
	OrderGroupID      string    `json:"order_group_id"`
	ShopID            *string   `json:"shop_id"`
	Status            string    `json:"status"`
	FulfillmentStatus string    `json:"fulfillment_status"`
	Channel           string    `json:"order_channel"`
	Currency          string    `json:"currency"`
	TotalMinor        int64     `json:"total_minor"`
	PlacedAt          time.Time `json:"placed_at"`
}

type OrderDetail struct {
	Order
	SubtotalMinor   int64           `json:"subtotal_minor"`
	DiscountMinor   int64           `json:"discount_minor"`
	ShippingMinor   int64           `json:"shipping_minor"`
	TaxMinor        int64           `json:"tax_minor"`
	ShippingAddress json.RawMessage `json:"shipping_address"`
	CustomerNote    *string         `json:"customer_note"`
	Items           []Item          `json:"items"`
}

type Item struct {
	ID             string  `json:"id"`
	ProductID      *string `json:"product_id"`
	VariantID      *string `json:"variant_id"`
	SKU            *string `json:"sku"`
	Name           string  `json:"name"`
	Quantity       int     `json:"quantity"`
	UnitPriceMinor int64   `json:"unit_price_minor"`
	DiscountMinor  int64   `json:"discount_minor"`
	TaxMinor       int64   `json:"tax_minor"`
	LineTotalMinor int64   `json:"line_total_minor"`
	Currency       string  `json:"currency"`
}

type scope int

const (
	customerScope scope = iota
	sellerScope
	adminScope
)

func (h Handler) CustomerList(w http.ResponseWriter, req *http.Request) {
	h.list(w, req, customerScope)
}
func (h Handler) SellerList(w http.ResponseWriter, req *http.Request) { h.list(w, req, sellerScope) }
func (h Handler) AdminList(w http.ResponseWriter, req *http.Request)  { h.list(w, req, adminScope) }
func (h Handler) CustomerDetail(w http.ResponseWriter, req *http.Request) {
	h.detail(w, req, customerScope)
}
func (h Handler) SellerDetail(w http.ResponseWriter, req *http.Request) {
	h.detail(w, req, sellerScope)
}
func (h Handler) AdminDetail(w http.ResponseWriter, req *http.Request) { h.detail(w, req, adminScope) }

func ownerClause(s scope) string {
	switch s {
	case customerScope:
		return ` AND g.customer_id=$1::uuid`
	case sellerScope:
		return ` AND EXISTS (SELECT 1 FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
            WHERE sh.id=o.shop_id AND sp.user_id=$1::uuid AND sp.verification_status='approved' AND sh.status='active')`
	default:
		return ` AND $1::uuid IS NOT NULL`
	}
}

func (h Handler) list(w http.ResponseWriter, req *http.Request, s scope) {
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
	if len(status) > 40 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	from, to, ok := h.dateRange(req)
	if !ok {
		httpx.Error(w, 400, "invalid date range")
		return
	}
	filter := ` FROM commerce.orders o JOIN commerce.order_groups g ON g.id=o.order_group_id
        WHERE o.deleted_at IS NULL` + ownerClause(s) + ` AND ($2::text='' OR o.status=$2)
        AND ($3::timestamptz IS NULL OR o.placed_at >= $3) AND ($4::timestamptz IS NULL OR o.placed_at < $4)`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, user.ID, status, from, to).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT o.id::text,o.order_number,o.order_group_id::text,o.shop_id::text,
        o.status,o.fulfillment_status,o.order_channel,o.currency,o.total_minor,o.placed_at`+filter+`
        ORDER BY o.placed_at DESC,o.id DESC LIMIT $5 OFFSET $6`, user.ID, status, from, to, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Order{}
	for rows.Next() {
		var o Order
		var shop sql.NullString
		if err := rows.Scan(&o.ID, &o.OrderNumber, &o.OrderGroupID, &shop, &o.Status, &o.FulfillmentStatus, &o.Channel, &o.Currency, &o.TotalMinor, &o.PlacedAt); err != nil {
			unavailable(w)
			return
		}
		if shop.Valid {
			o.ShopID = &shop.String
		}
		items = append(items, o)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) detail(w http.ResponseWriter, req *http.Request, s scope) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var o OrderDetail
	var shop, note sql.NullString
	err := h.DB.QueryRowContext(req.Context(), `SELECT o.id::text,o.order_number,o.order_group_id::text,o.shop_id::text,
        o.status,o.fulfillment_status,o.order_channel,o.currency,o.total_minor,o.placed_at,
        o.subtotal_minor,o.discount_minor,o.shipping_minor,o.tax_minor,o.shipping_address_snapshot,o.customer_note
        FROM commerce.orders o JOIN commerce.order_groups g ON g.id=o.order_group_id
        WHERE o.id=$2::uuid AND o.deleted_at IS NULL`+ownerClause(s), user.ID, id).
		Scan(&o.ID, &o.OrderNumber, &o.OrderGroupID, &shop, &o.Status, &o.FulfillmentStatus, &o.Channel, &o.Currency, &o.TotalMinor, &o.PlacedAt,
			&o.SubtotalMinor, &o.DiscountMinor, &o.ShippingMinor, &o.TaxMinor, &o.ShippingAddress, &note)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if shop.Valid {
		o.ShopID = &shop.String
	}
	if note.Valid {
		o.CustomerNote = &note.String
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,product_id::text,variant_id::text,sku_snapshot,name_snapshot,quantity,
        unit_price_minor,discount_minor,tax_minor,line_total_minor,currency FROM commerce.order_items WHERE order_id=$1::uuid ORDER BY id`, id)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	o.Items = []Item{}
	for rows.Next() {
		var item Item
		var product, variant, sku sql.NullString
		if err := rows.Scan(&item.ID, &product, &variant, &sku, &item.Name, &item.Quantity, &item.UnitPriceMinor, &item.DiscountMinor, &item.TaxMinor, &item.LineTotalMinor, &item.Currency); err != nil {
			unavailable(w)
			return
		}
		if product.Valid {
			item.ProductID = &product.String
		}
		if variant.Valid {
			item.VariantID = &variant.String
		}
		if sku.Valid {
			item.SKU = &sku.String
		}
		o.Items = append(o.Items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": o})
}

func (h Handler) dateRange(req *http.Request) (any, any, bool) {
	var from, to any
	loc := h.Location
	if loc == nil {
		loc = time.UTC
	}
	if raw := req.URL.Query().Get("from"); raw != "" {
		parsed, err := time.ParseInLocation("2006-01-02", raw, loc)
		if err != nil {
			return nil, nil, false
		}
		from = parsed.UTC()
	}
	if raw := req.URL.Query().Get("to"); raw != "" {
		parsed, err := time.ParseInLocation("2006-01-02", raw, loc)
		if err != nil {
			return nil, nil, false
		}
		to = parsed.AddDate(0, 0, 1).UTC()
	}
	if from != nil && to != nil && !from.(time.Time).Before(to.(time.Time)) {
		return nil, nil, false
	}
	return from, to, true
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "orders unavailable") }
