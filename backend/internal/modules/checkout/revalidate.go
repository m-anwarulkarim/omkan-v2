package checkout

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"math"
	"reflect"
	"sort"

	"github.com/kaz2cu/omkan-v2/backend/internal/modules/shipping"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

var ErrQuoteChanged = errors.New("quote no longer matches cart, price, stock or address")

// revalidateQuote runs under the caller's cart lock. It locks every product,
// variant and stock balance in stable variant order before any reservation.
func revalidateQuote(ctx context.Context, tx *sql.Tx, userID, cartID string, quoted Quote) error {
	if !httpx.ValidUUID(quoted.AddressID) || len(quoted.Lines) == 0 || len(quoted.Lines) > 100 ||
		quoted.ShippingMode != "product_wise_shipping" || quoted.TotalMinor <= 0 {
		return ErrQuoteChanged
	}
	var mode string
	if err := tx.QueryRowContext(ctx, `SELECT value #>> '{}' FROM system_settings WHERE key='shipping_type'`).Scan(&mode); err != nil {
		return err
	}
	if mode != quoted.ShippingMode {
		return ErrQuoteChanged
	}
	var address []byte
	err := tx.QueryRowContext(ctx, `SELECT jsonb_build_object(
		'recipient_name',recipient_name,'phone',phone,'line1',line1,'line2',line2,
		'country_id',country_id,'state_id',state_id,'city_id',city_id,'area_id',area_id,'postal_code',postal_code)
		FROM identity.addresses WHERE id=$1::uuid AND user_id=$2::uuid
		AND country_id IS NOT NULL
		AND EXISTS(SELECT 1 FROM geo.countries c WHERE c.id=identity.addresses.country_id AND c.is_active)`, quoted.AddressID, userID).Scan(&address)
	if errors.Is(err, sql.ErrNoRows) {
		return ErrQuoteChanged
	}
	if err != nil {
		return err
	}
	var a, b any
	if json.Unmarshal(address, &a) != nil || json.Unmarshal(quoted.Address, &b) != nil || !reflect.DeepEqual(a, b) {
		return ErrQuoteChanged
	}
	var itemCount int
	if err := tx.QueryRowContext(ctx, `SELECT count(*) FROM commerce.cart_items WHERE cart_id=$1::uuid`, cartID).Scan(&itemCount); err != nil {
		return err
	}
	if itemCount != len(quoted.Lines) {
		return ErrQuoteChanged
	}
	lines := append([]QuoteLine(nil), quoted.Lines...)
	sort.Slice(lines, func(i, j int) bool { return lines[i].VariantID < lines[j].VariantID })
	current := Quote{}
	for i, expected := range lines {
		if !httpx.ValidUUID(expected.VariantID) || (i > 0 && expected.VariantID == lines[i-1].VariantID) {
			return ErrQuoteChanged
		}
		var actual QuoteLine
		var shop, ruleCurrency sql.NullString
		var ruleAmount sql.NullInt64
		var ruleMultiply sql.NullBool
		var active bool
		var available, tax int64
		var currency string
		err := tx.QueryRowContext(ctx, `SELECT p.id::text,p.shop_id::text,p.name,v.sku,ci.quantity,v.price_minor,v.currency,
			b.on_hand-b.reserved,sr.amount_minor,sr.currency,sr.multiply_by_quantity,
			(p.status='published' AND p.product_type='physical' AND p.deleted_at IS NULL AND v.is_active
			AND (p.shop_id IS NULL OR (sh.status='active' AND sp.verification_status='approved'))),
			CASE WHEN v.price_minor <= 1000000000000 AND ci.quantity <= 100 THEN
				ROUND(v.price_minor::numeric*ci.quantity*COALESCE((SELECT SUM(t.rate_percent)
				FROM catalog.product_taxes pt JOIN catalog.taxes t ON t.id=pt.tax_id
				WHERE pt.product_id=p.id AND t.is_active),0)/100)::bigint ELSE 0 END
			FROM commerce.cart_items ci JOIN catalog.variants v ON v.id=ci.variant_id
			JOIN catalog.products p ON p.id=v.product_id
			JOIN catalog.inventory_balances b ON b.variant_id=v.id
			LEFT JOIN shipping.product_rules sr ON sr.product_id=p.id
			LEFT JOIN sellers.shops sh ON sh.id=p.shop_id
			LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
			WHERE ci.cart_id=$1::uuid AND ci.variant_id=$2::uuid
			FOR UPDATE OF p,v,b`, cartID, expected.VariantID).
			Scan(&actual.ProductID, &shop, &actual.Name, &actual.SKU, &actual.Quantity,
				&actual.UnitPrice, &currency, &available, &ruleAmount, &ruleCurrency, &ruleMultiply, &active, &tax)
		if errors.Is(err, sql.ErrNoRows) {
			return ErrQuoteChanged
		}
		if err != nil {
			return err
		}
		if !active || !ruleAmount.Valid || !ruleCurrency.Valid || !ruleMultiply.Valid ||
			currency != quoted.Currency || ruleCurrency.String != quoted.Currency ||
			actual.Quantity < 1 || actual.Quantity > 100 || available < actual.Quantity ||
			actual.UnitPrice < 0 || actual.UnitPrice > 1_000_000_000_000 ||
			actual.UnitPrice > math.MaxInt64/actual.Quantity || tax < 0 {
			return ErrQuoteChanged
		}
		actual.VariantID = expected.VariantID
		if shop.Valid {
			actual.ShopID = &shop.String
		}
		actual.SubtotalMinor = actual.UnitPrice * actual.Quantity
		actual.TaxMinor = tax
		actual.ShippingMinor, err = shipping.ProductWiseCost(ruleAmount.Int64, actual.Quantity, ruleMultiply.Bool)
		if err != nil || !addLine(&current, &actual) || !reflect.DeepEqual(actual, expected) {
			return ErrQuoteChanged
		}
	}
	couponRes, err := resolveCartCoupon(ctx, tx, cartID, userID, quoted.Currency, current.SubtotalMinor)
	if err != nil {
		return err
	}
	if (couponRes.CouponID == nil) != (quoted.CouponID == nil) ||
		(couponRes.CouponID != nil && *couponRes.CouponID != *quoted.CouponID) ||
		couponRes.DiscountMinor != quoted.DiscountMinor {
		return ErrQuoteChanged
	}
	expectedTotal := current.TotalMinor - couponRes.DiscountMinor
	if expectedTotal < 0 {
		expectedTotal = 0
	}
	if current.SubtotalMinor != quoted.SubtotalMinor || current.TaxMinor != quoted.TaxMinor ||
		current.ShippingMinor != quoted.ShippingMinor || expectedTotal != quoted.TotalMinor {
		return ErrQuoteChanged
	}
	return nil
}
