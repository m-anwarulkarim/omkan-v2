package cart

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"math"
	"net/http"
	"strings"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// ApplyCoupon validates an active coupon and attaches it to the customer's cart.
func (h Handler) ApplyCoupon(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Code string `json:"code"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid coupon payload")
		return
	}
	code := strings.TrimSpace(input.Code)
	if len(code) < 2 || len(code) > 64 {
		httpx.Error(w, 400, "invalid coupon code")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var cartID, cartCurrency string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text,currency FROM commerce.carts
		WHERE customer_id=$1::uuid FOR UPDATE`, user.ID).Scan(&cartID, &cartCurrency)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "cart is empty")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}

	var subtotal int64
	if err := tx.QueryRowContext(req.Context(), `SELECT COALESCE(SUM(v.price_minor*ci.quantity),0)
		FROM commerce.cart_items ci JOIN catalog.variants v ON v.id=ci.variant_id
		WHERE ci.cart_id=$1::uuid`, cartID).Scan(&subtotal); err != nil {
		unavailable(w)
		return
	}
	if subtotal <= 0 {
		httpx.Error(w, 409, "cart is empty")
		return
	}

	var couponID, discountType string
	var valueMinor, minOrder sql.NullInt64
	var valuePercent sql.NullFloat64
	var couponCurrency sql.NullString
	var usageLimit, perCustomerLimit sql.NullInt32
	err = tx.QueryRowContext(req.Context(), `SELECT id::text,discount_type,value_minor,value_percent,currency,
		minimum_order_minor,usage_limit,per_customer_limit
		FROM marketing.coupons
		WHERE lower(code)=lower($1) AND status='active'
		AND (starts_at IS NULL OR starts_at <= now())
		AND (ends_at IS NULL OR ends_at > now())
		FOR SHARE`, code).
		Scan(&couponID, &discountType, &valueMinor, &valuePercent, &couponCurrency, &minOrder, &usageLimit, &perCustomerLimit)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "coupon not found or expired")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if couponCurrency.Valid && couponCurrency.String != cartCurrency {
		httpx.Error(w, 409, "coupon currency does not match cart")
		return
	}
	if minOrder.Valid && subtotal < minOrder.Int64 {
		httpx.Error(w, 422, "cart subtotal does not meet coupon minimum")
		return
	}
	if usageLimit.Valid {
		var used int64
		if err := tx.QueryRowContext(req.Context(), `SELECT count(*) FROM marketing.coupon_redemptions WHERE coupon_id=$1::uuid`, couponID).Scan(&used); err != nil {
			unavailable(w)
			return
		}
		if used >= int64(usageLimit.Int32) {
			httpx.Error(w, 409, "coupon usage limit reached")
			return
		}
	}
	if perCustomerLimit.Valid {
		var usedByUser int64
		if err := tx.QueryRowContext(req.Context(), `SELECT count(*) FROM marketing.coupon_redemptions
			WHERE coupon_id=$1::uuid AND customer_id=$2::uuid`, couponID, user.ID).Scan(&usedByUser); err != nil {
			unavailable(w)
			return
		}
		if usedByUser >= int64(perCustomerLimit.Int32) {
			httpx.Error(w, 409, "you have already reached the usage limit for this coupon")
			return
		}
	}

	discount := ComputeCouponDiscount(subtotal, discountType, valueMinor.Int64, valuePercent.Float64)
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO commerce.cart_coupons(cart_id,coupon_id)
		VALUES($1::uuid,$2::uuid) ON CONFLICT (cart_id) DO UPDATE SET coupon_id=EXCLUDED.coupon_id, selected_at=now()`,
		cartID, couponID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{
		"success": true,
		"data": map[string]any{
			"coupon_id":      couponID,
			"code":           strings.ToUpper(code),
			"discount_minor": discount,
			"currency":       cartCurrency,
		},
	})
}

// RemoveCoupon detaches any coupon from the customer's cart.
func (h Handler) RemoveCoupon(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	if _, err := h.DB.ExecContext(req.Context(), `DELETE FROM commerce.cart_coupons
		WHERE cart_id IN (SELECT id FROM commerce.carts WHERE customer_id=$1::uuid)`, user.ID); err != nil {
		unavailable(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// ComputeCouponDiscount calculates capped non-negative discount minor units.
func ComputeCouponDiscount(subtotalMinor int64, discountType string, valueMinor int64, valuePercent float64) int64 {
	if subtotalMinor <= 0 {
		return 0
	}
	var discount int64
	switch discountType {
	case "fixed":
		discount = valueMinor
	case "percent":
		if valuePercent <= 0 {
			return 0
		}
		if valuePercent > 100 {
			valuePercent = 100
		}
		discount = int64(math.Round(float64(subtotalMinor) * (valuePercent / 100.0)))
	}
	if discount < 0 {
		return 0
	}
	if discount > subtotalMinor {
		return subtotalMinor
	}
	return discount
}
