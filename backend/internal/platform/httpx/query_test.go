package httpx

import (
	"net/http/httptest"
	"testing"
)

func TestParsePageBounds(t *testing.T) {
	for _, path := range []string{"/?page=0", "/?limit=101", "/?page=no", "/?page=100001"} {
		if _, ok := ParsePage(httptest.NewRequest("GET", path, nil)); ok {
			t.Fatalf("accepted %s", path)
		}
	}
	page, ok := ParsePage(httptest.NewRequest("GET", "/?page=3&limit=25", nil))
	if !ok || page.Offset != 50 {
		t.Fatalf("unexpected page: %+v", page)
	}
}

func TestValidIdempotencyKey(t *testing.T) {
	if !ValidIdempotencyKey("request-1234:stock_5") {
		t.Fatal("safe idempotency key rejected")
	}
	for _, key := range []string{"short", "request key with spaces", "request/with/slashes", "x\nInjected-Header: yes"} {
		if ValidIdempotencyKey(key) {
			t.Fatalf("unsafe idempotency key accepted: %q", key)
		}
	}
}
