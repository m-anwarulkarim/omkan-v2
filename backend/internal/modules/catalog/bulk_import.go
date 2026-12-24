package catalog

import (
	"encoding/csv"
	"io"
	"net/http"
	"strconv"
	"strings"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// AdminBulkImportProducts streams CSV rows (name,slug,sku,currency,price_minor,stock) into catalog tables.
func (h Handler) AdminBulkImportProducts(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 2<<20)
	reader := csv.NewReader(req.Body)
	header, err := reader.Read()
	if err != nil || len(header) < 6 {
		httpx.Error(w, 400, "csv header must be: name,slug,sku,currency,price_minor,stock")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		httpx.Error(w, 503, "bulk import unavailable")
		return
	}
	defer tx.Rollback()

	imported := 0
	for {
		row, err := reader.Read()
		if err == io.EOF {
			break
		}
		if err != nil || len(row) < 6 {
			httpx.Error(w, 400, "malformed csv row")
			return
		}
		name := strings.TrimSpace(row[0])
		slug := strings.ToLower(strings.TrimSpace(row[1]))
		sku := strings.TrimSpace(row[2])
		cur := strings.ToUpper(strings.TrimSpace(row[3]))
		price, pErr := strconv.ParseInt(strings.TrimSpace(row[4]), 10, 64)
		stock, sErr := strconv.ParseInt(strings.TrimSpace(row[5]), 10, 64)
		if name == "" || slug == "" || sku == "" || len(cur) != 3 || pErr != nil || sErr != nil || price < 0 || stock < 0 {
			httpx.Error(w, 400, "invalid product values in csv")
			return
		}
		var productID string
		if err := tx.QueryRowContext(req.Context(), `INSERT INTO catalog.products(name,slug,product_type,status,published_at)
			VALUES($1,$2,'physical','published',now())
			ON CONFLICT (lower(slug)) WHERE deleted_at IS NULL DO UPDATE SET name=EXCLUDED.name, updated_at=now()
			RETURNING id::text`, name, slug).Scan(&productID); err != nil {
			httpx.Error(w, 409, "bulk import conflict on slug "+slug)
			return
		}
		var variantID string
		if err := tx.QueryRowContext(req.Context(), `INSERT INTO catalog.variants(product_id,sku,currency,price_minor)
			VALUES($1::uuid,$2,$3,$4)
			ON CONFLICT (sku) DO UPDATE SET price_minor=EXCLUDED.price_minor, updated_at=now()
			RETURNING id::text`, productID, sku, cur, price).Scan(&variantID); err != nil {
			httpx.Error(w, 409, "bulk import conflict on sku "+sku)
			return
		}
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO catalog.inventory_balances(variant_id,on_hand,reserved)
			VALUES($1::uuid,$2,0)
			ON CONFLICT (variant_id) DO UPDATE SET on_hand=EXCLUDED.on_hand, updated_at=now()`, variantID, stock); err != nil {
			httpx.Error(w, 503, "bulk import unavailable")
			return
		}
		imported++
	}
	if err := tx.Commit(); err != nil {
		httpx.Error(w, 503, "bulk import unavailable")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"imported": imported}})
}
