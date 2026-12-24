package marketing

import (
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

// Storefront returns active flash deals, banners, and published CMS pages/blogs summary.
func (h Handler) Storefront(w http.ResponseWriter, req *http.Request) {
	type banner struct {
		ID    string  `json:"id"`
		Slot  string  `json:"slot"`
		Title *string `json:"title"`
		Link  *string `json:"link_url"`
	}
	banners := []banner{}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,slot,title,link_url
		FROM marketing.banners WHERE is_active ORDER BY sort_order,created_at DESC LIMIT 30`)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var b banner
			if rows.Scan(&b.ID, &b.Slot, &b.Title, &b.Link) == nil {
				banners = append(banners, b)
			}
		}
	}
	type flash struct {
		ID       string    `json:"id"`
		Slug     string    `json:"slug"`
		Title    string    `json:"title"`
		StartsAt time.Time `json:"starts_at"`
		EndsAt   time.Time `json:"ends_at"`
	}
	flashes := []flash{}
	fRows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,slug,title,starts_at,ends_at
		FROM marketing.flash_deals WHERE status='active' AND ends_at > now() ORDER BY ends_at ASC LIMIT 10`)
	if err == nil {
		defer fRows.Close()
		for fRows.Next() {
			var f flash
			if fRows.Scan(&f.ID, &f.Slug, &f.Title, &f.StartsAt, &f.EndsAt) == nil {
				flashes = append(flashes, f)
			}
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"banners": banners, "flash_deals": flashes}})
}

func (h Handler) SubscribeNewsletter(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Email string `json:"email"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !strings.Contains(input.Email, "@") {
		httpx.Error(w, 400, "valid email is required")
		return
	}
	_, err := h.DB.ExecContext(req.Context(), `INSERT INTO marketing.subscribers(email,status)
		VALUES(lower($1),'subscribed') ON CONFLICT (lower(email)) DO UPDATE SET status='subscribed'`,
		strings.TrimSpace(input.Email))
	if err != nil {
		httpx.Error(w, 503, "marketing unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true})
}

func (h Handler) WishlistList(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT w.product_id::text,p.name,p.slug
		FROM identity.wishlists w JOIN catalog.products p ON p.id=w.product_id
		WHERE w.user_id=$1::uuid AND p.deleted_at IS NULL ORDER BY w.created_at DESC`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "wishlist unavailable")
		return
	}
	defer rows.Close()
	type item struct {
		ProductID string `json:"product_id"`
		Name      string `json:"name"`
		Slug      string `json:"slug"`
	}
	items := []item{}
	for rows.Next() {
		var it item
		if rows.Scan(&it.ProductID, &it.Name, &it.Slug) == nil {
			items = append(items, it)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) WishlistAdd(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		ProductID string `json:"product_id"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.ProductID) {
		httpx.Error(w, 400, "invalid product_id")
		return
	}
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO identity.wishlists(user_id,product_id)
		VALUES($1::uuid,$2::uuid) ON CONFLICT DO NOTHING`, user.ID, input.ProductID); err != nil {
		httpx.Error(w, 404, "product not found")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true})
}

func (h Handler) WishlistRemove(w http.ResponseWriter, req *http.Request) {
	productID := chi.URLParam(req, "productID")
	if !httpx.ValidUUID(productID) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, _ = h.DB.ExecContext(req.Context(), `DELETE FROM identity.wishlists WHERE user_id=$1::uuid AND product_id=$2::uuid`, user.ID, productID)
	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) FollowShop(w http.ResponseWriter, req *http.Request) {
	shopID := chi.URLParam(req, "shopID")
	if !httpx.ValidUUID(shopID) {
		httpx.Error(w, 400, "invalid shop id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	if _, err := h.DB.ExecContext(req.Context(), `INSERT INTO identity.followed_shops(user_id,shop_id)
		VALUES($1::uuid,$2::uuid) ON CONFLICT DO NOTHING`, user.ID, shopID); err != nil {
		httpx.Error(w, 404, "shop not found")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true})
}

func (h Handler) UnfollowShop(w http.ResponseWriter, req *http.Request) {
	shopID := chi.URLParam(req, "shopID")
	if !httpx.ValidUUID(shopID) {
		httpx.Error(w, 400, "invalid shop id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	_, _ = h.DB.ExecContext(req.Context(), `DELETE FROM identity.followed_shops WHERE user_id=$1::uuid AND shop_id=$2::uuid`, user.ID, shopID)
	w.WriteHeader(http.StatusNoContent)
}
