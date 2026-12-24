package shipping

import (
	"net/http"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

// CalculateShippingCost computes shipping minor units for any supported mode.
func CalculateShippingCost(mode string, flatMinor int64, productCosts []int64, areaMinor, carrierMinor int64) int64 {
	switch mode {
	case "flat_rate":
		if flatMinor < 0 {
			return 0
		}
		return flatMinor
	case "product_wise_shipping":
		var sum int64
		for _, c := range productCosts {
			if c > 0 {
				sum += c
			}
		}
		return sum
	case "area_wise_shipping":
		if areaMinor < 0 {
			return 0
		}
		return areaMinor
	case "carrier_wise_shipping":
		if carrierMinor < 0 {
			return 0
		}
		return carrierMinor
	default:
		return 0
	}
}

// PublicPickupPoints lists active store pickup points for checkout selection.
func (h Handler) PublicPickupPoints(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,shop_id::text,name,contact_phone,address_text
		FROM shipping.pickup_points WHERE is_active ORDER BY name`)
	if err != nil {
		httpx.Error(w, 503, "shipping unavailable")
		return
	}
	defer rows.Close()
	type point struct {
		ID      string  `json:"id"`
		ShopID  *string `json:"shop_id"`
		Name    string  `json:"name"`
		Phone   *string `json:"contact_phone"`
		Address string  `json:"address_text"`
	}
	items := []point{}
	for rows.Next() {
		var p point
		var shopID, phone *string
		if err := rows.Scan(&p.ID, &shopID, &p.Name, &phone, &p.Address); err != nil {
			httpx.Error(w, 503, "shipping unavailable")
			return
		}
		p.ShopID, p.Phone = shopID, phone
		items = append(items, p)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}
