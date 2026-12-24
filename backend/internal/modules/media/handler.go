package media

import (
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

// AdminGallery lists catalog/CMS/banner media assets while excluding user/seller/rider profile avatars and KYC docs.
func (h Handler) AdminGallery(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	filter := ` WHERE purpose NOT IN ('avatar','profile','kyc','offline_proof')
		AND storage_key NOT ILIKE '%/avatars/%' AND storage_key NOT ILIKE '%/kyc/%'`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*) FROM media_assets`+filter).Scan(&total); err != nil {
		httpx.Error(w, 503, "media unavailable")
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,purpose,storage_key,mime_type,byte_size,created_at
		FROM media_assets`+filter+` ORDER BY created_at DESC LIMIT $1 OFFSET $2`, page.Limit, page.Offset)
	if err != nil {
		httpx.Error(w, 503, "media unavailable")
		return
	}
	defer rows.Close()
	type asset struct {
		ID         string    `json:"id"`
		Purpose    string    `json:"purpose"`
		StorageKey string    `json:"storage_key"`
		MimeType   string    `json:"mime_type"`
		ByteSize   int64     `json:"byte_size"`
		CreatedAt  time.Time `json:"created_at"`
	}
	items := []asset{}
	for rows.Next() {
		var a asset
		if err := rows.Scan(&a.ID, &a.Purpose, &a.StorageKey, &a.MimeType, &a.ByteSize, &a.CreatedAt); err != nil {
			httpx.Error(w, 503, "media unavailable")
			return
		}
		items = append(items, a)
	}
	httpx.List(w, items, total, page)
}

// RegisterAsset records a validated uploaded media object metadata entry.
func (h Handler) RegisterAsset(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Purpose    string `json:"purpose"`
		StorageKey string `json:"storage_key"`
		MimeType   string `json:"mime_type"`
		ByteSize   int64  `json:"byte_size"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		strings.TrimSpace(input.StorageKey) == "" || input.ByteSize <= 0 {
		httpx.Error(w, 400, "invalid media asset payload")
		return
	}
	purpose := strings.ToLower(strings.TrimSpace(input.Purpose))
	if purpose == "" {
		purpose = "product"
	}
	var id string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO media_assets(owner_user_id,purpose,storage_key,mime_type,byte_size)
		VALUES($1::uuid,$2,$3,$4,$5) RETURNING id::text`,
		user.ID, purpose, strings.TrimSpace(input.StorageKey), strings.TrimSpace(input.MimeType), input.ByteSize).Scan(&id)
	if err != nil {
		httpx.Error(w, 503, "media unavailable")
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": id, "purpose": purpose}})
}
