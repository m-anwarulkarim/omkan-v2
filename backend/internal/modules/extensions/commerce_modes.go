package extensions

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) OpenPOSSession(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		ShopID         *string `json:"shop_id"`
		OpeningMinor   int64   `json:"opening_cash_minor"`
		Currency       string  `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.OpeningMinor < 0 || len(input.Currency) != 3 {
		httpx.Error(w, 400, "invalid pos session payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO commerce.pos_sessions
		(operator_id,shop_id,opening_cash_minor,currency,status)
		VALUES($1::uuid,$2::uuid,$3,$4,'open') RETURNING id::text`,
		user.ID, input.ShopID, input.OpeningMinor, strings.ToUpper(input.Currency)).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "pos unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "status": "open"}})
}

func (h Handler) PublicPreorders(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,product_id::text,deposit_minor,currency,release_at,status
		FROM preorder.campaigns WHERE status='active' ORDER BY release_at ASC LIMIT 50`)
	if err != nil {
		httpx.Error(w, 503, "preorders unavailable")
		return
	}
	defer rows.Close()
	type campaign struct {
		ID           string    `json:"id"`
		ProductID    string    `json:"product_id"`
		DepositMinor int64     `json:"deposit_minor"`
		Currency     string    `json:"currency"`
		ReleaseAt    time.Time `json:"release_at"`
		Status       string    `json:"status"`
	}
	items := []campaign{}
	for rows.Next() {
		var c campaign
		if rows.Scan(&c.ID, &c.ProductID, &c.DepositMinor, &c.Currency, &c.ReleaseAt, &c.Status) == nil {
			items = append(items, c)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) PublicClassifieds(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,title,price_minor,currency,status,created_at
		FROM classified.listings WHERE status='published' ORDER BY created_at DESC LIMIT 50`)
	if err != nil {
		httpx.Error(w, 503, "classifieds unavailable")
		return
	}
	defer rows.Close()
	type listing struct {
		ID         string    `json:"id"`
		Title      string    `json:"title"`
		PriceMinor int64     `json:"price_minor"`
		Currency   string    `json:"currency"`
		Status     string    `json:"status"`
		CreatedAt  time.Time `json:"created_at"`
	}
	items := []listing{}
	for rows.Next() {
		var l listing
		if rows.Scan(&l.ID, &l.Title, &l.PriceMinor, &l.Currency, &l.Status, &l.CreatedAt) == nil {
			items = append(items, l)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) CreateClassified(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		Title       string `json:"title"`
		Description string `json:"description"`
		PriceMinor  int64  `json:"price_minor"`
		Currency    string `json:"currency"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		len(strings.TrimSpace(input.Title)) < 3 || input.PriceMinor < 0 || len(input.Currency) != 3 {
		httpx.Error(w, 400, "invalid classified listing")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO classified.listings
		(owner_id,title,description,price_minor,currency,status)
		VALUES($1::uuid,$2,$3,$4,$5,'pending') RETURNING id::text`,
		user.ID, strings.TrimSpace(input.Title), strings.TrimSpace(input.Description), input.PriceMinor, strings.ToUpper(input.Currency)).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "classifieds unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "status": "pending"}})
}
