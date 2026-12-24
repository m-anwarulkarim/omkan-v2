package shipping

import (
	"errors"
	"math"
)

var ErrInvalidProductCharge = errors.New("invalid product shipping charge")

// ProductWiseCost matches the live product-wise rule: one charge per line,
// or one charge per unit when quantity multiplication is enabled.
func ProductWiseCost(amountMinor, quantity int64, multiplyByQuantity bool) (int64, error) {
	if amountMinor < 0 || quantity < 1 {
		return 0, ErrInvalidProductCharge
	}
	if !multiplyByQuantity {
		return amountMinor, nil
	}
	if amountMinor > math.MaxInt64/quantity {
		return 0, ErrInvalidProductCharge
	}
	return amountMinor * quantity, nil
}
