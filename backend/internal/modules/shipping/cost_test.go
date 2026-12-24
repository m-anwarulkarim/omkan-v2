package shipping

import (
	"math"
	"testing"
)

func TestProductWiseCost(t *testing.T) {
	tests := []struct {
		name     string
		amount   int64
		quantity int64
		multiply bool
		want     int64
		wantErr  bool
	}{
		{"fixed per line", 150, 3, false, 150, false},
		{"per unit", 150, 3, true, 450, false},
		{"free shipping", 0, 2, true, 0, false},
		{"invalid quantity", 150, 0, true, 0, true},
		{"overflow", math.MaxInt64, 2, true, 0, true},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got, err := ProductWiseCost(test.amount, test.quantity, test.multiply)
			if got != test.want || (err != nil) != test.wantErr {
				t.Fatalf("got cost=%d err=%v, want cost=%d err=%v", got, err, test.want, test.wantErr)
			}
		})
	}
}
