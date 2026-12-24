package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) ProductReviews(w http.ResponseWriter, req *http.Request) {
	productID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(productID) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,user_id::text,rating,comment,created_at
		FROM catalog.product_reviews WHERE product_id=$1::uuid AND is_published ORDER BY created_at DESC LIMIT 50`, productID)
	if err != nil {
		httpx.Error(w, 503, "reviews unavailable")
		return
	}
	defer rows.Close()
	type review struct {
		ID        string    `json:"id"`
		UserID    string    `json:"user_id"`
		Rating    int       `json:"rating"`
		Comment   *string   `json:"comment"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []review{}
	for rows.Next() {
		var r review
		if rows.Scan(&r.ID, &r.UserID, &r.Rating, &r.Comment, &r.CreatedAt) == nil {
			items = append(items, r)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) CreateReview(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		ProductID string `json:"product_id"`
		Rating    int    `json:"rating"`
		Comment   string `json:"comment"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		!httpx.ValidUUID(input.ProductID) || input.Rating < 1 || input.Rating > 5 {
		httpx.Error(w, 400, "invalid review payload")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO catalog.product_reviews(product_id,user_id,rating,comment)
		VALUES($1::uuid,$2::uuid,$3,$4) RETURNING id::text`,
		input.ProductID, user.ID, input.Rating, strings.TrimSpace(input.Comment)).Scan(&id)
	if err != nil {
		httpx.Error(w, 409, "review could not be saved")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

func (h Handler) ProductQueries(w http.ResponseWriter, req *http.Request) {
	productID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(productID) {
		httpx.Error(w, 400, "invalid product id")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,question,answer,created_at
		FROM catalog.product_queries WHERE product_id=$1::uuid ORDER BY created_at DESC LIMIT 50`, productID)
	if err != nil {
		httpx.Error(w, 503, "queries unavailable")
		return
	}
	defer rows.Close()
	type q struct {
		ID        string    `json:"id"`
		Question  string    `json:"question"`
		Answer    *string   `json:"answer"`
		CreatedAt time.Time `json:"created_at"`
	}
	items := []q{}
	for rows.Next() {
		var it q
		if rows.Scan(&it.ID, &it.Question, &it.Answer, &it.CreatedAt) == nil {
			items = append(items, it)
		}
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

func (h Handler) CreateQuery(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		ProductID string `json:"product_id"`
		Question  string `json:"question"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		!httpx.ValidUUID(input.ProductID) || len(strings.TrimSpace(input.Question)) < 3 {
		httpx.Error(w, 400, "invalid product question")
		return
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO catalog.product_queries(product_id,customer_id,question)
		VALUES($1::uuid,$2::uuid,$3) RETURNING id::text`,
		input.ProductID, user.ID, strings.TrimSpace(input.Question)).Scan(&id)
	if err != nil {
		httpx.Error(w, 404, "product not found")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id}})
}

func (h Handler) SellerAnswerQuery(w http.ResponseWriter, req *http.Request) {
	queryID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(queryID) {
		httpx.Error(w, 400, "invalid query id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Answer string `json:"answer"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || len(strings.TrimSpace(input.Answer)) < 2 {
		httpx.Error(w, 400, "answer is required")
		return
	}
	res, err := h.DB.ExecContext(req.Context(), `UPDATE catalog.product_queries pq
		SET answer=$1, answered_by=$2::uuid, answered_at=now()
		FROM catalog.products p JOIN sellers.shops sh ON sh.id=p.shop_id JOIN sellers.profiles sp ON sp.id=sh.seller_id
		WHERE pq.id=$3::uuid AND pq.product_id=p.id AND sp.user_id=$2::uuid`,
		strings.TrimSpace(input.Answer), user.ID, queryID)
	if err != nil {
		httpx.Error(w, 503, "queries unavailable")
		return
	}
	if n, _ := res.RowsAffected(); n == 0 || errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "product query not found")
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true})
}
