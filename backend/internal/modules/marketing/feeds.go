package marketing

import (
	"encoding/csv"
	"encoding/json"
	"encoding/xml"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// FacebookCatalogueCSV streams active published products for Meta Commerce Manager.
func (h Handler) FacebookCatalogueCSV(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT p.id::text,p.name,p.slug,COALESCE(v.price_minor,0),COALESCE(v.currency,'BDT')
		FROM catalog.products p
		LEFT JOIN LATERAL (SELECT price_minor,currency FROM catalog.variants WHERE product_id=p.id AND is_active ORDER BY price_minor ASC LIMIT 1) v ON true
		WHERE p.status='published' AND p.deleted_at IS NULL ORDER BY p.published_at DESC LIMIT 2000`)
	if err != nil {
		httpx.Error(w, 503, "feed unavailable")
		return
	}
	defer rows.Close()
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Cache-Control", "public, max-age=300")
	cw := csv.NewWriter(w)
	_ = cw.Write([]string{"id", "title", "link", "price", "availability", "condition"})
	for rows.Next() {
		var id, name, slug, cur string
		var priceMinor int64
		if rows.Scan(&id, &name, &slug, &priceMinor, &cur) == nil {
			price := strconv.FormatFloat(float64(priceMinor)/100.0, 'f', 2, 64) + " " + cur
			_ = cw.Write([]string{id, name, "/products/" + slug, price, "in stock", "new"})
		}
	}
	cw.Flush()
}

// GoogleMerchantXML streams an RSS 2.0 Google Merchant Center feed.
func (h Handler) GoogleMerchantXML(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT p.id::text,p.name,p.slug
		FROM catalog.products p WHERE p.status='published' AND p.deleted_at IS NULL ORDER BY p.published_at DESC LIMIT 1000`)
	if err != nil {
		httpx.Error(w, 503, "feed unavailable")
		return
	}
	defer rows.Close()
	type item struct {
		ID    string `xml:"g:id"`
		Title string `xml:"title"`
		Link  string `xml:"link"`
	}
	type rss struct {
		XMLName xml.Name `xml:"rss"`
		Version string   `xml:"version,attr"`
		XmlnsG  string   `xml:"xmlns:g,attr"`
		Title   string   `xml:"channel>title"`
		Items   []item   `xml:"channel>item"`
	}
	feed := rss{Version: "2.0", XmlnsG: "http://base.google.com/ns/1.0", Title: "OMKAN Product Feed"}
	for rows.Next() {
		var it item
		var slug string
		if rows.Scan(&it.ID, &it.Title, &slug) == nil {
			it.Link = "/products/" + slug
			feed.Items = append(feed.Items, it)
		}
	}
	w.Header().Set("Content-Type", "application/xml; charset=utf-8")
	w.Header().Set("Cache-Control", "public, max-age=300")
	_, _ = w.Write([]byte(xml.Header))
	_ = xml.NewEncoder(w).Encode(feed)
}

func (h Handler) AdminCreateFlashDeal(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Slug     string    `json:"slug"`
		Title    string    `json:"title"`
		StartsAt time.Time `json:"starts_at"`
		EndsAt   time.Time `json:"ends_at"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.Slug) == "" || strings.TrimSpace(input.Title) == "" || !input.EndsAt.After(input.StartsAt) {
		httpx.Error(w, 400, "invalid flash deal payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO marketing.flash_deals(slug,title,starts_at,ends_at,status)
		VALUES($1,$2,$3,$4,'active') RETURNING id::text`,
		strings.ToLower(strings.TrimSpace(input.Slug)), strings.TrimSpace(input.Title), input.StartsAt, input.EndsAt).Scan(&id)
	if err != nil {
		httpx.Error(w, 409, "flash deal could not be created")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}
