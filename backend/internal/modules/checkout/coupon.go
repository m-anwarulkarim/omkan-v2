package checkout

import (
	"context"
	"database/sql"
	"errors"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/cart"
)

type couponResolution struct {
	CouponID      *string
	CouponCode    *string
	DiscountMinor int64
}

// resolveCartCoupon validates any coupon attached to cartID and returns its
// computed discount against subtotalMinor.
func resolveCartCoupon(ctx context.Context, tx *sql.Tx, cartID, userID, cartCurrency string, subtotalMinor int64) (couponResolution, error) {
	var couponID, code, discountType string
	var valueMinor, minOrder sql.NullInt64
	var valuePercent sql.NullFloat64
	var couponCurrency sql.NullString
	var usageLimit, perCustomerLimit sql.NullInt32
	err := tx.QueryRowContext(ctx, `SELECT mc.id::text,mc.code,mc.discount_type,mc.value_minor,mc.value_percent,
		mc.currency,mc.minimum_order_minor,mc.usage_limit,mc.per_customer_limit
		FROM commerce.cart_coupons cc
		JOIN marketing.coupons mc ON mc.id=cc.coupon_id
		WHERE cc.cart_id=$1::uuid
		AND mc.status='active'
		AND (mc.starts_at IS NULL OR mc.starts_at <= now())
		AND (mc.ends_at IS NULL OR mc.ends_at > now())
		FOR SHARE OF mc`, cartID).
		Scan(&couponID, &code, &discountType, &valueMinor, &valuePercent, &couponCurrency, &minOrder, &usageLimit, &perCustomerLimit)
	if errors.Is(err, sql.ErrNoRows) {
		var attached bool
		if err2 := tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM commerce.cart_coupons WHERE cart_id=$1::uuid)`, cartID).Scan(&attached); err2 != nil {
			return couponResolution{}, err2
		}
		if attached {
			return couponResolution{}, ErrQuoteChanged
		}
		return couponResolution{}, nil
	}
	if err != nil {
		return couponResolution{}, err
	}
	if couponCurrency.Valid && couponCurrency.String != cartCurrency {
		return couponResolution{}, ErrQuoteChanged
	}
	if minOrder.Valid && subtotalMinor < minOrder.Int64 {
		return couponResolution{}, ErrQuoteChanged
	}
	if usageLimit.Valid {
		var used int64
		if err := tx.QueryRowContext(ctx, `SELECT count(*) FROM marketing.coupon_redemptions WHERE coupon_id=$1::uuid`, couponID).Scan(&used); err != nil {
			return couponResolution{}, err
		}
		if used >= int64(usageLimit.Int32) {
			return couponResolution{}, ErrQuoteChanged
		}
	}
	if perCustomerLimit.Valid {
		var usedByUser int64
		if err := tx.QueryRowContext(ctx, `SELECT count(*) FROM marketing.coupon_redemptions
			WHERE coupon_id=$1::uuid AND customer_id=$2::uuid`, couponID, userID).Scan(&usedByUser); err != nil {
			return couponResolution{}, err
		}
		if usedByUser >= int64(perCustomerLimit.Int32) {
			return couponResolution{}, ErrQuoteChanged
		}
	}
	discount := cart.ComputeCouponDiscount(subtotalMinor, discountType, valueMinor.Int64, valuePercent.Float64)
	return couponResolution{
		CouponID:      &couponID,
		CouponCode:    &code,
		DiscountMinor: discount,
	}, nil
}
