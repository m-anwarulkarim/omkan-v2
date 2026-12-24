package accounts

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

var shopSlug = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

func (h Handler) SellerApplication(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	if !h.verifiedApplicant(w, req, user.ID) {
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 8<<10)
	var input struct {
		ShopName    string `json:"shop_name"`
		ShopSlug    string `json:"shop_slug"`
		Description string `json:"description"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid seller application")
		return
	}
	input.ShopName = strings.TrimSpace(input.ShopName)
	input.ShopSlug = strings.ToLower(strings.TrimSpace(input.ShopSlug))
	input.Description = strings.TrimSpace(input.Description)
	if utf8.RuneCountInString(input.ShopName) < 2 || utf8.RuneCountInString(input.ShopName) > 100 || len(input.ShopSlug) > 80 || !shopSlug.MatchString(input.ShopSlug) || utf8.RuneCountInString(input.Description) > 2000 {
		httpx.Error(w, 400, "invalid shop name, slug or description")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var sellerID, shopID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO sellers.profiles(user_id,verification_status)
        VALUES($1::uuid,'pending') ON CONFLICT(user_id) DO NOTHING RETURNING id::text`, user.ID).Scan(&sellerID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "seller application already exists")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	err = tx.QueryRowContext(req.Context(), `INSERT INTO sellers.shops(seller_id,name,slug,description,status)
        VALUES($1::uuid,$2,$3,$4,'pending') ON CONFLICT DO NOTHING RETURNING id::text`, sellerID, input.ShopName, input.ShopSlug, input.Description).Scan(&shopID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "shop slug already exists")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]string{"seller_id": sellerID, "shop_id": shopID, "status": "pending"}})
}

func (h Handler) RiderApplication(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	if !h.verifiedApplicant(w, req, user.ID) {
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		VehicleType   string `json:"vehicle_type"`
		ServiceAreaID string `json:"service_area_id"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid rider application")
		return
	}
	input.VehicleType = strings.TrimSpace(input.VehicleType)
	switch input.VehicleType {
	case "walking", "bicycle", "motorcycle", "car", "van":
	default:
		httpx.Error(w, 400, "invalid vehicle type")
		return
	}
	var area any
	if input.ServiceAreaID != "" {
		if !httpx.ValidUUID(input.ServiceAreaID) {
			httpx.Error(w, 400, "invalid service area")
			return
		}
		var exists bool
		if err := h.DB.QueryRowContext(req.Context(), `SELECT EXISTS(SELECT 1 FROM geo.areas WHERE id=$1::uuid AND is_active)`, input.ServiceAreaID).Scan(&exists); err != nil {
			unavailable(w)
			return
		}
		if !exists {
			httpx.Error(w, 404, "service area not found")
			return
		}
		area = input.ServiceAreaID
	}
	var riderID string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO riders.profiles(user_id,status,vehicle_type,service_area_id)
        VALUES($1::uuid,'pending',$2,$3::uuid) ON CONFLICT(user_id) DO NOTHING RETURNING id::text`, user.ID, input.VehicleType, area).Scan(&riderID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "rider application already exists")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]string{"rider_id": riderID, "status": "pending"}})
}

func (h Handler) ApplicationStatus(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var seller, rider sql.NullString
	if err := h.DB.QueryRowContext(req.Context(), `SELECT
        (SELECT verification_status FROM sellers.profiles WHERE user_id=$1::uuid),
        (SELECT status FROM riders.profiles WHERE user_id=$1::uuid)`, user.ID).Scan(&seller, &rider); err != nil {
		unavailable(w)
		return
	}
	var sellerStatus, riderStatus any
	if seller.Valid {
		sellerStatus = seller.String
	}
	if rider.Valid {
		riderStatus = rider.String
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"seller_status": sellerStatus, "rider_status": riderStatus}})
}

func (h Handler) verifiedApplicant(w http.ResponseWriter, req *http.Request, userID string) bool {
	var verified bool
	err := h.DB.QueryRowContext(req.Context(), `SELECT email_verified_at IS NOT NULL FROM identity.users
        WHERE id=$1::uuid AND status='active' AND deleted_at IS NULL`, userID).Scan(&verified)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 403, "active account required")
		return false
	}
	if err != nil {
		unavailable(w)
		return false
	}
	if !verified {
		httpx.Error(w, 403, "email verification required")
		return false
	}
	return true
}
