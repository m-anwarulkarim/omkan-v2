package admin

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type ModerationHandler struct{ DB *sql.DB }

type PendingProduct struct {
	ID     string  `json:"id"`
	Name   string  `json:"name"`
	Slug   string  `json:"slug"`
	ShopID *string `json:"shop_id"`
}

type PendingSeller struct {
	ID     string `json:"id"`
	UserID string `json:"user_id"`
	Name   string `json:"name"`
	Email  string `json:"email"`
}

func (h ModerationHandler) PendingProducts(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM catalog.products WHERE status='pending' AND deleted_at IS NULL`).Scan(&total); err != nil {
		moderationUnavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,name,slug,shop_id::text FROM catalog.products
        WHERE status='pending' AND deleted_at IS NULL ORDER BY created_at,id LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer rows.Close()
	items := []PendingProduct{}
	for rows.Next() {
		var item PendingProduct
		var shop sql.NullString
		if err := rows.Scan(&item.ID, &item.Name, &item.Slug, &shop); err != nil {
			moderationUnavailable(w)
			return
		}
		if shop.Valid {
			item.ShopID = &shop.String
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		moderationUnavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h ModerationHandler) PendingSellers(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM sellers.profiles WHERE verification_status='pending'`).Scan(&total); err != nil {
		moderationUnavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT s.id::text,u.id::text,u.name,COALESCE(u.email,'')
        FROM sellers.profiles s JOIN identity.users u ON u.id=s.user_id
        WHERE s.verification_status='pending' ORDER BY s.created_at,s.id LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer rows.Close()
	items := []PendingSeller{}
	for rows.Next() {
		var item PendingSeller
		if err := rows.Scan(&item.ID, &item.UserID, &item.Name, &item.Email); err != nil {
			moderationUnavailable(w)
			return
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		moderationUnavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h ModerationHandler) DecideProduct(w http.ResponseWriter, req *http.Request) {
	h.decide(w, req, "product")
}
func (h ModerationHandler) DecideSeller(w http.ResponseWriter, req *http.Request) {
	h.decide(w, req, "seller")
}

func (h ModerationHandler) decide(w http.ResponseWriter, req *http.Request, entity string) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Decision string `json:"decision"`
	}
	decoder := json.NewDecoder(req.Body)
	decoder.DisallowUnknownFields()
	if decoder.Decode(&input) != nil || decoder.Decode(new(any)) != io.EOF || (input.Decision != "approve" && input.Decision != "reject") {
		httpx.Error(w, 400, "decision must be approve or reject")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		moderationUnavailable(w)
		return
	}
	defer tx.Rollback()
	var next, sellerUserID string
	if entity == "product" {
		next = "published"
		if input.Decision == "reject" {
			next = "rejected"
		}
		err = tx.QueryRowContext(req.Context(), `UPDATE catalog.products p SET status=$1,
            published_at=CASE WHEN $1='published' THEN now() ELSE published_at END, updated_at=now()
            WHERE p.id=$2::uuid AND p.status='pending' AND p.deleted_at IS NULL
            AND ($1 <> 'published' OR EXISTS(SELECT 1 FROM catalog.variants v WHERE v.product_id=p.id AND v.is_active))
            AND ($1 <> 'published' OR p.product_type <> 'physical' OR EXISTS(
                SELECT 1 FROM shipping.product_rules sr WHERE sr.product_id=p.id
                AND NOT EXISTS(SELECT 1 FROM catalog.variants sv WHERE sv.product_id=p.id
                    AND sv.is_active AND sv.currency<>sr.currency)))
            AND ($1 <> 'published' OR p.shop_id IS NULL OR EXISTS(
                SELECT 1 FROM sellers.shops sh JOIN sellers.profiles sp ON sp.id=sh.seller_id
                WHERE sh.id=p.shop_id AND sh.status='active' AND sp.verification_status='approved'))
            RETURNING p.status`, next, id).Scan(&next)
	} else {
		next = "approved"
		if input.Decision == "reject" {
			next = "rejected"
		}
		err = tx.QueryRowContext(req.Context(), `UPDATE sellers.profiles SET verification_status=$1,updated_at=now()
            WHERE id=$2::uuid AND verification_status='pending' RETURNING verification_status,user_id::text`, next, id).Scan(&next, &sellerUserID)
	}
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "record is missing or already reviewed")
		return
	}
	if err != nil {
		moderationUnavailable(w)
		return
	}
	if entity == "seller" {
		shopStatus := "rejected"
		if next == "approved" {
			shopStatus = "active"
		}
		if _, err = tx.ExecContext(req.Context(), `UPDATE sellers.shops SET status=$1,updated_at=now()
            WHERE seller_id=$2::uuid AND status='pending'`, shopStatus, id); err != nil {
			moderationUnavailable(w)
			return
		}
		if next == "approved" {
			if _, err = tx.ExecContext(req.Context(), `INSERT INTO identity.user_roles(user_id,role_id,granted_by)
                SELECT $1::uuid,id,$2::uuid FROM identity.roles WHERE code='seller'
                ON CONFLICT(user_id,role_id) DO NOTHING`, sellerUserID, user.ID); err != nil {
				moderationUnavailable(w)
				return
			}
		}
	}
	meta, _ := json.Marshal(map[string]string{"from": "pending", "to": next})
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
        VALUES($1::uuid,$2,$3,$4,$5::jsonb)`, user.ID, "moderation."+input.Decision, entity, id, meta); err != nil {
		moderationUnavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		moderationUnavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": next}})
}

func moderationUnavailable(w http.ResponseWriter) { httpx.Error(w, 503, "moderation unavailable") }
