package couriers

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestSteadfastBookingContract(t *testing.T) {
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		if r.Method != "POST" || r.URL.Path != "/create_order" || r.Header.Get("Api-Key") != "test-api" || r.Header.Get("Secret-Key") != "test-secret" {
			t.Error("invalid provider request")
		}
		var body Booking
		if json.NewDecoder(r.Body).Decode(&body) != nil || body.Invoice != "ORD-1" {
			t.Error("invalid booking payload")
		}
		_, _ = w.Write([]byte(`{"status":200,"consignment":{"consignment_id":123,"tracking_code":"TRK","status":"in_review"}}`))
	}))
	defer server.Close()
	client := NewSteadfastClient("test-api", "test-secret")
	client.BaseURL = server.URL
	result, err := client.Book(context.Background(), Booking{Invoice: "ORD-1"})
	if err != nil || result.ConsignmentID != "123" || result.TrackingCode != "TRK" || calls != 1 {
		t.Fatalf("booking result %+v, error %v, calls %d", result, err, calls)
	}
}

func TestSteadfastUnconfirmedDoesNotRetry(t *testing.T) {
	calls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { calls++; w.WriteHeader(500) }))
	defer server.Close()
	client := NewSteadfastClient("test-api", "test-secret")
	client.BaseURL = server.URL
	if _, err := client.Book(context.Background(), Booking{Invoice: "ORD-1"}); err != ErrProviderUnconfirmed || calls != 1 {
		t.Fatalf("unexpected error %v, calls %d", err, calls)
	}
}

func TestBookingPhoneAndMinorUnits(t *testing.T) {
	if phone := normalizePhone("+880 1712-345678"); phone != "01712345678" || !bangladeshPhone.MatchString(phone) {
		t.Fatalf("phone normalization failed: %q", phone)
	}
	if amount := amountDecimal(12345); amount != "123.45" {
		t.Fatalf("COD conversion failed: %q", amount)
	}
}
