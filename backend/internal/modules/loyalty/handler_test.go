package loyalty

import "testing"

func TestConvertPointsToMinor(t *testing.T) {
	if got := ConvertPointsToMinor(50, 10); got != 500 {
		t.Fatalf("got %d, want 500", got)
	}
	if got := ConvertPointsToMinor(0, 10); got != 0 {
		t.Fatalf("got %d, want 0", got)
	}
	if got := ConvertPointsToMinor(5, 10); got != 50 {
		t.Fatalf("got %d, want 50", got)
	}
}
