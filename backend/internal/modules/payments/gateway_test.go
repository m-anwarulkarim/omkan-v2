package payments

import "testing"

func TestGatewayRegistry(t *testing.T) {
	providers := []string{"bkash", "nagad", "sslcommerz"}
	for _, p := range providers {
		gw, ok := GetGateway(p)
		if !ok {
			t.Errorf("GetGateway(%q) not registered", p)
			continue
		}
		if gw == nil {
			t.Errorf("GetGateway(%q) returned nil gateway", p)
		}
	}
}

func TestGetGatewayUnknown(t *testing.T) {
	_, ok := GetGateway("nonexistent_provider")
	if ok {
		t.Error("GetGateway(\"nonexistent_provider\") should return false")
	}
}

func TestRegisterAndRetrieveCustomGateway(t *testing.T) {
	RegisterGateway("test_provider", &SSLCommerzGateway{})
	gw, ok := GetGateway("test_provider")
	if !ok || gw == nil {
		t.Error("custom registered gateway should be retrievable")
	}
}
