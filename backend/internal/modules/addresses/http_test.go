package addresses

import "testing"

func TestAddressValidationRequiresConsistentLocationAndContact(t *testing.T) {
	base := Input{
		RecipientName: "Test Customer",
		Phone:         "+8801712345678",
		Line1:         "House 12, Road 4",
		CountryID:     "11111111-1111-1111-1111-111111111111",
	}
	if !validInput(base) {
		t.Fatal("valid country-level address was rejected")
	}
	tests := []struct {
		name string
		edit func(*Input)
	}{
		{"city without state", func(v *Input) { v.CityID = "22222222-2222-2222-2222-222222222222" }},
		{"area without city", func(v *Input) { v.AreaID = "33333333-3333-3333-3333-333333333333" }},
		{"invalid phone", func(v *Input) { v.Phone = "call me" }},
		{"invalid country", func(v *Input) { v.CountryID = "Bangladesh" }},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			input := base
			test.edit(&input)
			if validInput(input) {
				t.Fatal("invalid address was accepted")
			}
		})
	}
}
