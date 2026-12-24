package shipping

import "testing"

func TestCalculateShippingCost(t *testing.T) {
	if got := CalculateShippingCost("flat_rate", 6000, nil, 0, 0); got != 6000 {
		t.Fatalf("flat_rate = %d, want 6000", got)
	}
	if got := CalculateShippingCost("product_wise_shipping", 0, []int64{3000, 4500}, 0, 0); got != 7500 {
		t.Fatalf("product_wise = %d, want 7500", got)
	}
	if got := CalculateShippingCost("area_wise_shipping", 0, nil, 8000, 0); got != 8000 {
		t.Fatalf("area_wise = %d, want 8000", got)
	}
	if got := CalculateShippingCost("carrier_wise_shipping", 0, nil, 0, 12000); got != 12000 {
		t.Fatalf("carrier_wise = %d, want 12000", got)
	}
}
