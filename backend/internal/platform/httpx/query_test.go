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

func TestValidUUID(t *testing.T) {
	valid := []string{
		"550e8400-e29b-41d4-a716-446655440000",
		"6ba7b810-9dad-11d1-80b4-00c04fd430c8",
		"AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE",
	}
	for _, id := range valid {
		if !ValidUUID(id) {
			t.Fatalf("valid UUID rejected: %s", id)
		}
	}
	invalid := []string{
		"",
		"not-a-uuid",
		"550e8400-e29b-41d4-a716",
		"550e8400-e29b-41d4-a716-44665544000g",
		"550e8400e29b41d4a716446655440000",
		"550e8400-e29b-41d4-a716-446655440000-extra",
	}
	for _, id := range invalid {
		if ValidUUID(id) {
			t.Fatalf("invalid UUID accepted: %q", id)
		}
	}
}

func TestSearchTerm(t *testing.T) {
	tests := []struct {
		name, input, want string
	}{
		{"trims whitespace", "  hello  ", "hello"},
		{"escapes backslash", `a\b`, `a\\b`},
		{"escapes percent", "50%off", `50\%off`},
		{"escapes underscore", "user_name", `user\_name`},
		{"escapes all together", `10%_\`, `10\%\_\\`},
		{"empty string", "", ""},
		{"normal text unchanged", "hello world", "hello world"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := SearchTerm(tt.input)
			if got != tt.want {
				t.Errorf("SearchTerm(%q) = %q, want %q", tt.input, got, tt.want)
			}
		})
	}
}

func TestSearchTermTruncation(t *testing.T) {
	long := make([]byte, 150)
	for i := range long {
		long[i] = 'a'
	}
	got := SearchTerm(string(long))
	if len(got) != 100 {
		t.Fatalf("expected 100 chars, got %d", len(got))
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
