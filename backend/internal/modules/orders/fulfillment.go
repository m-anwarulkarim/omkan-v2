package orders

import (
	"context"
	"database/sql"
	"errors"
)

var ErrOrderNotDeliverable = errors.New("order not deliverable")

// RecordRiderTransition is the order domain's single writer for rider-driven
// fulfillment changes. It runs in the caller's transaction with the job event.
func RecordRiderTransition(ctx context.Context, tx *sql.Tx, orderID, jobID, actorID, jobStatus string) error {
	fulfillment := map[string]string{
		"assigned": "assigned", "picked_up": "picked_up", "on_the_way": "in_transit", "completed": "delivered",
	}[jobStatus]
	if fulfillment == "" {
		return ErrOrderNotDeliverable
	}
	var previous string
	err := tx.QueryRowContext(ctx, `SELECT fulfillment_status FROM commerce.orders
        WHERE id=$1::uuid AND deleted_at IS NULL AND status NOT IN ('cancelled','refunded') FOR UPDATE`, orderID).Scan(&previous)
	if errors.Is(err, sql.ErrNoRows) {
		return ErrOrderNotDeliverable
	}
	if err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `UPDATE commerce.orders SET fulfillment_status=$1,updated_at=now()
        WHERE id=$2::uuid`, fulfillment, orderID); err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `INSERT INTO commerce.order_events
        (order_id,event_type,from_status,to_status,source_type,source_id,operation_key,actor_id)
        VALUES($1::uuid,'fulfillment_changed',$2,$3,'rider_job',$4,$5,$6::uuid)`,
		orderID, previous, fulfillment, jobID, "rider:"+jobID+":"+jobStatus, actorID)
	return err
}
