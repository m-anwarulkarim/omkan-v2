package orders

import "testing"

func TestValidateMerchantIncrease(t *testing.T) {
	cfg := AdjustmentSettings{
		MerchantPriceAdjustEnabled:        true,
		MerchantMaxIncreasePct:            10,
		RequireCustomerApprovalOnIncrease: true,
	}
	if err := ValidateMerchantIncrease(10000, -500, cfg); err != nil {
		t.Fatalf("discount should always be allowed, got: %v", err)
	}
	if err := ValidateMerchantIncrease(10000, 1000, cfg); err != nil {
		t.Fatalf("exact 10%% increase should be allowed, got: %v", err)
	}
	if err := ValidateMerchantIncrease(10000, 1001, cfg); err == nil {
		t.Fatal("10.01%% increase should be rejected")
	}
	disabled := cfg
	disabled.MerchantPriceAdjustEnabled = false
	if err := ValidateMerchantIncrease(10000, 100, disabled); err == nil {
		t.Fatal("disabled merchant increase should be rejected")
	}
}

func TestCanTransition(t *testing.T) {
	if !canTransition(sellerAllowedTransitions, "pending", "confirmed") {
		t.Fatal("seller pending -> confirmed should be allowed")
	}
	if canTransition(sellerAllowedTransitions, "pending", "delivered") {
		t.Fatal("seller pending -> delivered should not be allowed")
	}
	if !canTransition(adminAllowedTransitions, "ready_to_ship", "cancelled") {
		t.Fatal("admin ready_to_ship -> cancelled should be allowed")
	}
}
