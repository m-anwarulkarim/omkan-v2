package couriers

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

var bangladeshPhone = regexp.MustCompile(`^01[0-9]{9}$`)

type Handler struct {
	DB        *sql.DB
	Steadfast SteadfastClient
}

func (h Handler) SteadfastConfig(w http.ResponseWriter, req *http.Request) {
	var enabled bool
	var updated time.Time
	err := h.DB.QueryRowContext(req.Context(), `SELECT is_enabled,updated_at FROM couriers.integrations WHERE provider='steadfast'`).Scan(&enabled, &updated)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "integration not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"provider": "steadfast", "enabled": enabled,
		"credentials_configured": h.Steadfast.APIKey != "" && h.Steadfast.SecretKey != "", "updated_at": updated}})
}

func (h Handler) SetSteadfastConfig(w http.ResponseWriter, req *http.Request) {
	actor, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Enabled *bool `json:"enabled"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.Enabled == nil {
		httpx.Error(w, 400, "enabled is required")
		return
	}
	if *input.Enabled && (h.Steadfast.APIKey == "" || h.Steadfast.SecretKey == "") {
		httpx.Error(w, 409, "Steadfast credentials unavailable")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var enabled bool
	err = tx.QueryRowContext(req.Context(), `UPDATE couriers.integrations SET is_enabled=$1,updated_at=now()
        WHERE provider='steadfast' RETURNING is_enabled`, *input.Enabled).Scan(&enabled)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "integration not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
        VALUES($1::uuid,'courier.configuration_changed','courier_integration','steadfast',jsonb_build_object('enabled',$2::boolean))`, actor.ID, enabled); err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"provider": "steadfast", "enabled": enabled}})
}

type Shipment struct {
	ID            string    `json:"id"`
	OrderID       string    `json:"order_id"`
	Invoice       *string   `json:"invoice"`
	ConsignmentID *string   `json:"consignment_id"`
	TrackingCode  *string   `json:"tracking_code"`
	Status        string    `json:"status"`
	CODMinor      int64     `json:"cod_minor"`
	Currency      string    `json:"currency"`
	CreatedAt     time.Time `json:"created_at"`
}

func (h Handler) ListSteadfast(w http.ResponseWriter, req *http.Request) {
	page, ok := httpx.ParsePage(req)
	if !ok {
		httpx.Error(w, 400, "invalid pagination")
		return
	}
	status := strings.TrimSpace(req.URL.Query().Get("status"))
	if len(status) > 50 {
		httpx.Error(w, 400, "invalid status")
		return
	}
	filter := ` FROM couriers.shipments s JOIN couriers.integrations i ON i.id=s.integration_id
        WHERE i.provider='steadfast' AND ($1::text='' OR s.status=$1)`
	var total int64
	if err := h.DB.QueryRowContext(req.Context(), `SELECT count(*)`+filter, status).Scan(&total); err != nil {
		unavailable(w)
		return
	}
	rows, err := h.DB.QueryContext(req.Context(), `SELECT s.id::text,s.order_id::text,s.provider_invoice,s.consignment_id,s.tracking_code,
        s.status,s.cod_minor,s.currency,s.created_at`+filter+` ORDER BY s.created_at DESC,s.id DESC LIMIT $2 OFFSET $3`, status, page.Limit, page.Offset)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	items := []Shipment{}
	for rows.Next() {
		var item Shipment
		var invoice, consignment, tracking sql.NullString
		if err := rows.Scan(&item.ID, &item.OrderID, &invoice, &consignment, &tracking, &item.Status, &item.CODMinor, &item.Currency, &item.CreatedAt); err != nil {
			unavailable(w)
			return
		}
		if invoice.Valid {
			item.Invoice = &invoice.String
		}
		if consignment.Valid {
			item.ConsignmentID = &consignment.String
		}
		if tracking.Valid {
			item.TrackingCode = &tracking.String
		}
		items = append(items, item)
	}
	if rows.Err() != nil {
		unavailable(w)
		return
	}
	httpx.List(w, items, total, page)
}

// BookSteadfast commits an uncertain local booking before the provider call.
// Any timeout or malformed answer keeps the row locked for reconciliation.
func (h Handler) BookSteadfast(w http.ResponseWriter, req *http.Request) {
	orderID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(orderID) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	if h.Steadfast.APIKey == "" || h.Steadfast.SecretKey == "" {
		httpx.Error(w, 503, "Steadfast credentials unavailable")
		return
	}
	actor, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		CODMinor int64  `json:"cod_minor"`
		Note     string `json:"note"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.CODMinor < 0 || utf8.RuneCountInString(input.Note) > 480 {
		httpx.Error(w, 400, "invalid booking request")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var integrationID string
	err = tx.QueryRowContext(req.Context(), `SELECT id::text FROM couriers.integrations
        WHERE provider='steadfast' AND is_enabled`).Scan(&integrationID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "Steadfast is disabled")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var orderNumber, currency string
	var total int64
	var addressRaw []byte
	err = tx.QueryRowContext(req.Context(), `SELECT order_number,currency,total_minor,shipping_address_snapshot
        FROM commerce.orders WHERE id=$1::uuid AND deleted_at IS NULL AND status NOT IN ('cancelled','refunded') FOR UPDATE`, orderID).
		Scan(&orderNumber, &currency, &total, &addressRaw)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if currency != "BDT" || input.CODMinor > total || utf8.RuneCountInString(orderNumber) > 100 {
		httpx.Error(w, 422, "order currency, invoice or COD is invalid")
		return
	}
	var address struct {
		Name    string `json:"name"`
		Phone   string `json:"phone"`
		Address string `json:"address"`
	}
	if json.Unmarshal(addressRaw, &address) != nil {
		httpx.Error(w, 422, "recipient details missing")
		return
	}
	address.Name = strings.TrimSpace(address.Name)
	address.Address = strings.TrimSpace(address.Address)
	phone := normalizePhone(address.Phone)
	if !bangladeshPhone.MatchString(phone) || address.Name == "" || address.Address == "" || utf8.RuneCountInString(address.Name) > 100 || utf8.RuneCountInString(address.Address) > 490 {
		httpx.Error(w, 422, "recipient details invalid")
		return
	}
	booking := Booking{Invoice: orderNumber, RecipientName: address.Name, RecipientPhone: phone,
		RecipientAddress: address.Address, CODAmount: amountDecimal(input.CODMinor), Note: input.Note, DeliveryType: 0}
	snapshot, _ := json.Marshal(booking)
	var shipmentID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO couriers.shipments
        (order_id,integration_id,booking_key,provider_invoice,status,cod_minor,currency,recipient_snapshot)
        VALUES($1::uuid,$2::uuid,$3,$4,'booking_pending',$5,$6,$7::jsonb) RETURNING id::text`,
		orderID, integrationID, "steadfast:"+orderID, orderNumber, input.CODMinor, currency, addressRaw).Scan(&shipmentID)
	if err != nil {
		httpx.Error(w, 409, "booking already exists or is locked for review")
		return
	}
	_, err = tx.ExecContext(req.Context(), `INSERT INTO couriers.operations
        (integration_id,shipment_id,order_id,operation_type,operation_key,status,request_snapshot,requested_by)
        VALUES($1::uuid,$2::uuid,$3::uuid,'book',$4,'pending',$5::jsonb,$6::uuid)`,
		integrationID, shipmentID, orderID, "steadfast:book:"+orderID, snapshot, actor.ID)
	if err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	result, providerErr := h.Steadfast.Book(req.Context(), booking)
	if providerErr != nil {
		// A failed network call may have booked a parcel. Keep the unique lock.
		_, _ = h.DB.ExecContext(req.Context(), `UPDATE couriers.shipments SET status='needs_review',updated_at=now() WHERE id=$1::uuid`, shipmentID)
		_, _ = h.DB.ExecContext(req.Context(), `UPDATE couriers.operations SET status='needs_review',completed_at=now() WHERE shipment_id=$1::uuid AND operation_type='book'`, shipmentID)
		httpx.Error(w, 502, "booking not confirmed; check Steadfast before any retry")
		return
	}
	updateTx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer updateTx.Rollback()
	_, err = updateTx.ExecContext(req.Context(), `UPDATE couriers.shipments SET status=$1,consignment_id=$2,tracking_code=$3,
        booked_at=now(),updated_at=now() WHERE id=$4::uuid`, result.Status, result.ConsignmentID, result.TrackingCode, shipmentID)
	if err != nil {
		unavailable(w)
		return
	}
	_, err = updateTx.ExecContext(req.Context(), `UPDATE couriers.operations SET status='completed',remote_id=$1,completed_at=now()
        WHERE shipment_id=$2::uuid AND operation_type='book'`, result.ConsignmentID, shipmentID)
	if err != nil {
		unavailable(w)
		return
	}
	_, err = updateTx.ExecContext(req.Context(), `INSERT INTO couriers.shipment_events(shipment_id,status)
        VALUES($1::uuid,$2)`, shipmentID, result.Status)
	if err != nil || updateTx.Commit() != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]string{"id": shipmentID,
		"consignment_id": result.ConsignmentID, "tracking_code": result.TrackingCode, "status": result.Status}})
}

func (h Handler) RefreshSteadfast(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid shipment id")
		return
	}
	if h.Steadfast.APIKey == "" || h.Steadfast.SecretKey == "" {
		httpx.Error(w, 503, "Steadfast credentials unavailable")
		return
	}
	var consignment, status string
	var lastChecked sql.NullTime
	err := h.DB.QueryRowContext(req.Context(), `SELECT s.consignment_id,s.status,s.last_checked_at FROM couriers.shipments s
        JOIN couriers.integrations i ON i.id=s.integration_id
        WHERE s.id=$1::uuid AND i.provider='steadfast' AND i.is_enabled AND s.consignment_id IS NOT NULL`, id).
		Scan(&consignment, &status, &lastChecked)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "confirmed shipment not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if lastChecked.Valid && time.Since(lastChecked.Time) < 60*time.Second {
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": status}})
		return
	}
	next, err := h.Steadfast.Status(req.Context(), consignment)
	if err != nil {
		httpx.Error(w, 502, "Steadfast status unavailable")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	_, err = tx.ExecContext(req.Context(), `UPDATE couriers.shipments SET status=$1,last_checked_at=now(),updated_at=now()
        WHERE id=$2::uuid`, next, id)
	if err != nil {
		unavailable(w)
		return
	}
	if next != status {
		if _, err = tx.ExecContext(req.Context(), `INSERT INTO couriers.shipment_events(shipment_id,status)
        VALUES($1::uuid,$2)`, id, next); err != nil {
			unavailable(w)
			return
		}
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": id, "status": next}})
}

func (h Handler) ReconcileSteadfast(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid shipment id")
		return
	}
	if h.Steadfast.APIKey == "" || h.Steadfast.SecretKey == "" {
		httpx.Error(w, 503, "Steadfast credentials unavailable")
		return
	}
	var invoice string
	err := h.DB.QueryRowContext(req.Context(), `SELECT s.provider_invoice FROM couriers.shipments s
        JOIN couriers.integrations i ON i.id=s.integration_id
        WHERE s.id=$1::uuid AND i.provider='steadfast' AND i.is_enabled
        AND s.consignment_id IS NULL AND s.status IN ('booking_pending','needs_review')`, id).Scan(&invoice)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "unconfirmed shipment not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	result, err := h.Steadfast.TrackingByInvoice(req.Context(), invoice)
	if err != nil {
		httpx.Error(w, 409, "parcel not confirmed; booking remains locked")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var updatedID string
	err = tx.QueryRowContext(req.Context(), `UPDATE couriers.shipments
        SET consignment_id=$1,tracking_code=$2,status='pending',booked_at=now(),updated_at=now()
        WHERE id=$3::uuid AND consignment_id IS NULL RETURNING id::text`, result.ConsignmentID, result.TrackingCode, id).Scan(&updatedID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "shipment already reconciled")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `UPDATE couriers.operations SET status='completed',remote_id=$1,completed_at=now()
        WHERE shipment_id=$2::uuid AND operation_type='book'`, result.ConsignmentID, id); err != nil {
		unavailable(w)
		return
	}
	if _, err = tx.ExecContext(req.Context(), `INSERT INTO couriers.shipment_events(shipment_id,status)
        VALUES($1::uuid,'pending')`, id); err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]string{"id": updatedID,
		"consignment_id": result.ConsignmentID, "tracking_code": result.TrackingCode, "status": "pending"}})
}

func normalizePhone(raw string) string {
	digits := strings.Map(func(r rune) rune {
		if r >= '0' && r <= '9' {
			return r
		}
		return -1
	}, raw)
	return strings.TrimPrefix(digits, "88")
}

func amountDecimal(minor int64) string {
	return strconv.FormatInt(minor/100, 10) + "." + fmt.Sprintf("%02d", minor%100)
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "courier service unavailable") }
