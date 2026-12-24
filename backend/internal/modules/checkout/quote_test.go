package checkout

import (
	"math"
	"testing"
)

func TestQuoteLineTotalsRejectOverflow(t *testing.T) {
	quote := Quote{}
	line := QuoteLine{SubtotalMinor: 1000, TaxMinor: 100, ShippingMinor: 150}
	if !addLine(&quote, &line) || line.TotalMinor != 1250 || quote.TotalMinor != 1250 {
		t.Fatalf("unexpected quote total: line=%d quote=%d", line.TotalMinor, quote.TotalMinor)
	}
	tooLarge := QuoteLine{SubtotalMinor: math.MaxInt64, TaxMinor: 1}
	if addLine(&quote, &tooLarge) {
		t.Fatal("overflowing quote line was accepted")
	}
}
