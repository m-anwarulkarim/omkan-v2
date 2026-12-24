package orders

import (
	"net/http/httptest"
	"testing"
	"time"
)

func TestStoreDateRangeUsesDhakaDayBoundary(t *testing.T) {
	location, err := time.LoadLocation("Asia/Dhaka")
	if err != nil {
		t.Fatal(err)
	}
	h := Handler{Location: location}
	from, to, ok := h.dateRange(httptest.NewRequest("GET", "/?from=2026-12-24&to=2026-12-24", nil))
	if !ok {
		t.Fatal("date range rejected")
	}
	if got := from.(time.Time).Format(time.RFC3339); got != "2026-12-23T18:00:00Z" {
		t.Fatalf("wrong start: %s", got)
	}
	if got := to.(time.Time).Format(time.RFC3339); got != "2026-12-24T18:00:00Z" {
		t.Fatalf("wrong end: %s", got)
	}
}
