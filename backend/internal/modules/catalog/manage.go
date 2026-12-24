package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) AdminCreateCategory(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		ParentID  *string `json:"parent_id"`
		Name      string  `json:"name"`
		Slug      string  `json:"slug"`
		SortOrder int     `json:"sort_order"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.Name) == "" || strings.TrimSpace(input.Slug) == "" {
		httpx.Error(w, 400, "invalid category payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO catalog.categories(parent_id,name,slug,sort_order)
		VALUES($1::uuid,$2,$3,$4) RETURNING id::text`,
		input.ParentID, strings.TrimSpace(input.Name), strings.ToLower(strings.TrimSpace(input.Slug)), input.SortOrder).Scan(&id)
	if err != nil {
		httpx.Error(w, 409, "category could not be created")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

func (h Handler) AdminCreateBrand(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Name string `json:"name"`
		Slug string `json:"slug"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.Name) == "" || strings.TrimSpace(input.Slug) == "" {
		httpx.Error(w, 400, "invalid brand payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO catalog.brands(name,slug)
		VALUES($1,$2) RETURNING id::text`,
		strings.TrimSpace(input.Name), strings.ToLower(strings.TrimSpace(input.Slug))).Scan(&id)
	if err != nil {
		httpx.Error(w, 409, "brand could not be created")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

// SellerAddVariant adds a new SKU variant + inventory balance to an owned product.
func (h Handler) SellerAddVariant(w http.ResponseWriter, req *http.Request) {
	productID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(productID) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		SKU          string          `json:"sku"`
		Currency     string          `json:"currency"`
		PriceMinor   int64           `json:"price_minor"`
		OptionValues json.RawMessage `json:"option_values"`
		InitialStock int64           `json:"initial_stock"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.SKU) == "" || len(input.Currency) != 3 || input.PriceMinor < 0 || input.InitialStock < 0 {
		httpx.Error(w, 400, "invalid variant payload")
		return
	}
	if len(input.OptionValues) == 0 {
		input.OptionValues = json.RawMessage(`{}`)
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "catalog unavailable")
		return
	}
	defer tx.Rollback()

	var ownerCheck string
	err = tx.QueryRowContext(req.Context(), `SELECT p.id::text FROM catalog.products p
		JOIN sellers.shops sh ON sh.id=p.shop_id
		JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE p.id=$1::uuid AND sp.user_id=$2::uuid AND p.deleted_at IS NULL FOR UPDATE OF p`,
		productID, user.ID).Scan(&ownerCheck)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "product not found")
		return
	}
	if err != nil {
		httpx.Error(w, 503, "catalog unavailable")
		return
	}
	var variantID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO catalog.variants
		(product_id,sku,option_values,currency,price_minor)
		VALUES($1::uuid,$2,$3::jsonb,$4,$5) RETURNING id::text`,
		productID, strings.TrimSpace(input.SKU), []byte(input.OptionValues), strings.ToUpper(input.Currency), input.PriceMinor).Scan(&variantID)
	if err != nil {
		httpx.Error(w, 409, "duplicate sku or invalid variant")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO catalog.inventory_balances(variant_id,on_hand,reserved)
		VALUES($1::uuid,$2,0)`, variantID, input.InitialStock); err != nil {
		httpx.Error(w, 503, "catalog unavailable")
		return
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "catalog unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"variant_id": variantID}})
}

// SellerLowStock returns variants whose available stock is <= 5 units.
func (h Handler) SellerLowStock(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT v.id::text,p.id::text,p.name,v.sku,(b.on_hand-b.reserved) AS available
		FROM catalog.variants v
		JOIN catalog.products p ON p.id=v.product_id
		JOIN catalog.inventory_balances b ON b.variant_id=v.id
		JOIN sellers.shops sh ON sh.id=p.shop_id
		JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE sp.user_id=$1::uuid AND p.deleted_at IS NULL AND v.is_active AND (b.on_hand-b.reserved) <= 5
		ORDER BY available ASC LIMIT 100`, user.ID)
	if err != nil {
		httpx.Error(w, 503, "catalog unavailable")
		return
	}
	defer rows.Close()
	type lowItem struct {
		VariantID string `json:"variant_id"`
		ProductID string `json:"product_id"`
		Name      string `json:"name"`
		SKU       string `json:"sku"`
		Available int64  `json:"available"`
	}
	items := []lowItem{}
	for rows.Next() {
		var it lowItem
		if err := rows.Scan(&it.VariantID, &it.ProductID, &it.Name, &it.SKU, &it.Available); err != nil {
			httpx.Error(w, 503, "catalog unavailable")
			return
		}
		items = append(items, it)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
