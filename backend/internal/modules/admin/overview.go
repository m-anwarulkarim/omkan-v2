package admin

import (
	"database/sql"
	"net/http"
	"time"

	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type OverviewHandler struct {
	DB       *sql.DB
	Location *time.Location
}

type Overview struct {
	StoreDate                 string `json:"store_date"`
	TodayOrders               int64  `json:"today_orders"`
	TotalOrders               int64  `json:"total_orders"`
	TodayCourierEntries       int64  `json:"today_courier_entries"`
	PendingSellerApprovals    int64  `json:"pending_seller_approvals"`
	PendingProductApprovals   int64  `json:"pending_product_approvals"`
	PendingRiderCancellations int64  `json:"pending_rider_cancellations"`
	PendingRefunds            int64  `json:"pending_refunds"`
	ActiveCustomers           int64  `json:"active_customers"`
}

func (h OverviewHandler) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	now := time.Now().In(h.Location)
	start := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, h.Location)
	end := start.AddDate(0, 0, 1)
	result := Overview{StoreDate: start.Format("2006-01-02")}
	err := h.DB.QueryRowContext(req.Context(), `SELECT
        (SELECT count(*) FROM commerce.orders WHERE placed_at >= $1 AND placed_at < $2 AND deleted_at IS NULL),
        (SELECT count(*) FROM commerce.orders WHERE deleted_at IS NULL),
        (SELECT count(*) FROM couriers.shipments WHERE created_at >= $1 AND created_at < $2),
        (SELECT count(*) FROM sellers.profiles WHERE verification_status='pending'),
        (SELECT count(*) FROM catalog.products WHERE status='pending' AND deleted_at IS NULL),
        (SELECT count(*) FROM riders.cancel_requests WHERE status='requested'),
        (SELECT count(*) FROM refunds.requests WHERE status='requested'),
        (SELECT count(*) FROM identity.customer_profiles p JOIN identity.users u ON u.id=p.user_id WHERE u.status='active' AND u.deleted_at IS NULL)`,
		start.UTC(), end.UTC()).Scan(
		&result.TodayOrders, &result.TotalOrders, &result.TodayCourierEntries,
		&result.PendingSellerApprovals, &result.PendingProductApprovals,
		&result.PendingRiderCancellations, &result.PendingRefunds, &result.ActiveCustomers,
	)
	if err != nil {
		httpx.Error(w, http.StatusServiceUnavailable, "overview unavailable")
		return
	}
	httpx.Write(w, http.StatusOK, map[string]any{"success": true, "data": result})
}
