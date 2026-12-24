package cart

import "testing"

func TestComputeCouponDiscount(t *testing.T) {
	if got := ComputeCouponDiscount(10000, "fixed", 1500, 0); got != 1500 {
		t.Fatalf("fixed discount = %d, want 1500", got)
	}
	if got := ComputeCouponDiscount(1000, "fixed", 5000, 0); got != 1000 {
		t.Fatalf("capped fixed discount = %d, want 1000", got)
	}
	if got := ComputeCouponDiscount(10000, "percent", 0, 12.5); got != 1250 {
		t.Fatalf("percent discount = %d, want 1250", got)
	}
	if got := ComputeCouponDiscount(10000, "percent", 0, 150); got != 10000 {
		t.Fatalf("capped percent discount = %d, want 10000", got)
	}
	if got := ComputeCouponDiscount(0, "fixed", 500, 0); got != 0 {
		t.Fatalf("zero subtotal discount = %d, want 0", got)
	}
}
