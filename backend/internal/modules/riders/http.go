package riders

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/orders"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct{ DB *sql.DB }

type Job struct {
	ID          string     `json:"id"`
	OrderID     string     `json:"order_id"`
	OrderNumber string     `json:"order_number"`
	Status      string     `json:"status"`
	RiderID     *string    `json:"rider_id"`
	AssignedAt  *time.Time `json:"assigned_at"`
	CreatedAt   time.Time  `json:"created_at"`
}

type JobDetail struct {
	Job
	ShippingAddress json.RawMessage `json:"shipping_address"`
	Currency        string          `json:"currency"`
	TotalMinor      int64           `json:"total_minor"`
	PickedUpAt      *time.Time      `json:"picked_up_at"`
	DeliveredAt     *time.Time      `json:"delivered_at"`
}

func (h Handler) List(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	status := strings.TrimSpace(req.URL.Query().Get("status"))
	if len(status) > 40 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	filter := ` FROM riders.jobs j JOIN riders.profiles rp ON rp.user_id=$1::uuid AND rp.status='active'
        JOIN commerce.orders o ON o.id=j.order_id
        WHERE (j.rider_id=rp.id OR (j.rider_id IS NULL AND j.status='unassigned'))
        AND ($2::text='' OR j.status=$2)`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, user.ID, status).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT j.id::text,j.order_id::text,o.order_number,j.status,j.rider_id::text,j.assigned_at,j.created_at`+filter+`
        ORDER BY j.created_at DESC,j.id DESC LIMIT $3 OFFSET $4`, user.ID, status, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Job{}
	for rows.Next() {
		var item Job
		var rider sql.NullString
		var assigned sql.NullTime
		if err := rows.Scan(&item.ID, &item.OrderID, &item.OrderNumber, &item.Status, &rider, &assigned, &item.CreatedAt); err != nil {
			unavailable(w)
			return
		}
		if rider.Valid {
			item.RiderID = &rider.String
		}
		if assigned.Valid {
			item.AssignedAt = &assigned.Time
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

func (h Handler) Detail(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid job id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	var job JobDetail
	var rider sql.NullString
	var assigned, picked, delivered sql.NullTime
	err := h.DB.QueryRowContext(req.Context(), `SELECT j.id::text,j.order_id::text,o.order_number,j.status,j.rider_id::text,
        j.assigned_at,j.created_at,o.shipping_address_snapshot,o.currency,o.total_minor,j.picked_up_at,j.delivered_at
        FROM riders.jobs j JOIN commerce.orders o ON o.id=j.order_id
        JOIN riders.profiles rp ON rp.user_id=$1::uuid AND rp.status='active'
        WHERE j.id=$2::uuid AND j.rider_id=rp.id`, user.ID, id).
		Scan(&job.ID, &job.OrderID, &job.OrderNumber, &job.Status, &rider, &assigned, &job.CreatedAt, &job.ShippingAddress, &job.Currency, &job.TotalMinor, &picked, &delivered)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "job not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if rider.Valid {
		job.RiderID = &rider.String
	}
	if assigned.Valid {
		job.AssignedAt = &assigned.Time
	}
	if picked.Valid {
		job.PickedUpAt = &picked.Time
	}
	if delivered.Valid {
		job.DeliveredAt = &delivered.Time
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": job})
}

func (h Handler) Accept(w http.ResponseWriter, req *http.Request) { h.transition(w, req, "accept") }
func (h Handler) Pickup(w http.ResponseWriter, req *http.Request) { h.transition(w, req, "pickup") }
func (h Handler) OnTheWay(w http.ResponseWriter, req *http.Request) {
	h.transition(w, req, "on_the_way")
}
func (h Handler) Deliver(w http.ResponseWriter, req *http.Request) { h.transition(w, req, "deliver") }

func (h Handler) transition(w http.ResponseWriter, req *http.Request, action string) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid job id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var orderID, next string
	switch action {
	case "accept":
		next = "assigned"
		err = tx.QueryRowContext(req.Context(), `UPDATE riders.jobs j SET rider_id=rp.id,status='assigned',assigned_at=now()
            FROM riders.profiles rp WHERE j.id=$1::uuid AND j.status='unassigned' AND j.rider_id IS NULL
            AND rp.user_id=$2::uuid AND rp.status='active' RETURNING j.order_id::text`, id, user.ID).Scan(&orderID)
	case "pickup":
		next = "picked_up"
		err = tx.QueryRowContext(req.Context(), `UPDATE riders.jobs j SET status='picked_up',picked_up_at=now()
            FROM riders.profiles rp WHERE j.id=$1::uuid AND j.status='assigned' AND j.rider_id=rp.id
            AND rp.user_id=$2::uuid AND rp.status='active' RETURNING j.order_id::text`, id, user.ID).Scan(&orderID)
	case "on_the_way":
		next = "on_the_way"
		err = tx.QueryRowContext(req.Context(), `UPDATE riders.jobs j SET status='on_the_way'
            FROM riders.profiles rp WHERE j.id=$1::uuid AND j.status='picked_up' AND j.rider_id=rp.id
            AND rp.user_id=$2::uuid AND rp.status='active' RETURNING j.order_id::text`, id, user.ID).Scan(&orderID)
	case "deliver":
		next = "completed"
		err = tx.QueryRowContext(req.Context(), `UPDATE riders.jobs j SET status='completed',delivered_at=now()
            FROM riders.profiles rp WHERE j.id=$1::uuid AND j.status='on_the_way' AND j.rider_id=rp.id
            AND rp.user_id=$2::uuid AND rp.status='active' RETURNING j.order_id::text`, id, user.ID).Scan(&orderID)
	}
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "job unavailable or invalid transition")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO riders.job_events(job_id,event_type,operation_key,actor_id,metadata)
        VALUES($1::uuid,$2,$3,$4::uuid,jsonb_build_object('order_id',$5::text))`, id, next, "rider:"+id+":"+next, user.ID, orderID); err != nil {
		unavailable(w)
		return
	}
	if err = orders.RecordRiderTransition(req.Context(), tx, orderID, id, user.ID, next); err != nil {
		if errors.Is(err, orders.ErrOrderNotDeliverable) {
			httpx.Error(w, 409, "order cannot be delivered")
			return
		}
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "order_id": orderID, "status": next}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "rider jobs unavailable") }
