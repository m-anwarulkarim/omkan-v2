package orders

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type AdjustmentSettings struct {
	MerchantPriceAdjustEnabled          bool  `json:"merchant_price_adjust_enabled"`
	MerchantMaxIncreasePct              int64 `json:"merchant_max_increase_pct"`
	RequireCustomerApprovalOnIncrease   bool  `json:"require_customer_approval_on_increase"`
}

// ValidateMerchantIncrease checks whether a positive merchant adjustment is within configured bounds.
func ValidateMerchantIncrease(baseTotalMinor, deltaMinor int64, cfg AdjustmentSettings) error {
	if deltaMinor <= 0 {
		return nil
	}
	if !cfg.MerchantPriceAdjustEnabled {
		return errors.New("merchant price increase is disabled by admin")
	}
	if baseTotalMinor <= 0 {
		return errors.New("invalid base total")
	}
	maxIncrease := (baseTotalMinor * cfg.MerchantMaxIncreasePct) / 100
	if deltaMinor > maxIncrease {
		return errors.New("price increase exceeds allowed merchant percentage")
	}
	return nil
}

// SellerAdjustPrice lets a verified seller apply a discount immediately or request a capped increase.
func (h Handler) SellerAdjustPrice(w http.ResponseWriter, req *http.Request) {
	h.adjustPrice(w, req, sellerScope)
}

// AdminAdjustPrice lets an admin adjust any order price with zero percentage cap.
func (h Handler) AdminAdjustPrice(w http.ResponseWriter, req *http.Request) {
	h.adjustPrice(w, req, adminScope)
}

func (h Handler) adjustPrice(w http.ResponseWriter, req *http.Request, s scope) {
	orderID := chi.URLParam(req, "id")
	if !httpx.ValidUUID(orderID) {
		httpx.Error(w, 400, "invalid order id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		DeltaMinor int64  `json:"delta_minor"`
		Reason     string `json:"reason"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.DeltaMinor == 0 || len(strings.TrimSpace(input.Reason)) < 3 {
		httpx.Error(w, 400, "invalid price adjustment request")
		return
	}
	reason := strings.TrimSpace(input.Reason)
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var totalMinor, originalTotal, adjTotal int64
	var status string
	err = tx.QueryRowContext(req.Context(), `SELECT o.total_minor,COALESCE(o.original_total_minor,o.total_minor),
		o.price_adjustment_minor,o.status
		FROM commerce.orders o JOIN commerce.order_groups g ON g.id=o.order_group_id
		WHERE o.id=$2::uuid AND o.deleted_at IS NULL`+ownerClause(s)+` FOR UPDATE OF o`,
		user.ID, orderID).Scan(&totalMinor, &originalTotal, &adjTotal, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if status == "cancelled" || status == "refunded" {
		httpx.Error(w, 409, "cannot adjust cancelled or refunded order")
		return
	}
	if totalMinor+input.DeltaMinor < 0 {
		httpx.Error(w, 422, "adjusted total cannot be negative")
		return
	}

	adjStatus := "applied"
	role := "admin"
	var approvedBy any
	if s == sellerScope {
		role = "merchant"
		cfg := loadAdjustmentSettings(req, tx)
		if input.DeltaMinor > 0 {
			if err := ValidateMerchantIncrease(originalTotal, input.DeltaMinor, cfg); err != nil {
				httpx.Error(w, 403, err.Error())
				return
			}
			if cfg.RequireCustomerApprovalOnIncrease {
				adjStatus = "pending_approval"
			}
		}
	} else {
		approvedBy = user.ID
	}

	opKey := "adj:" + orderID + ":" + role + ":" + strconv.FormatInt(time.Now().UnixNano(), 10)
	var adjID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO commerce.price_adjustments
		(order_id,amount_minor,reason,operation_key,approved_by,adjusted_by_user_id,adjusted_by_role,status)
		VALUES($1::uuid,$2,$3,$4,$5::uuid,$6::uuid,$7,$8) RETURNING id::text`,
		orderID, input.DeltaMinor, reason, opKey, approvedBy, user.ID, role, adjStatus).Scan(&adjID)
	if err != nil {
		unavailable(w)
		return
	}
	if adjStatus == "applied" {
		if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.orders
			SET total_minor=total_minor+$1, price_adjustment_minor=price_adjustment_minor+$1,
			original_total_minor=COALESCE(original_total_minor,total_minor), updated_at=now()
			WHERE id=$2::uuid`, input.DeltaMinor, orderID); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{
		"success": true,
		"data": map[string]any{
			"id":          adjID,
			"order_id":    orderID,
			"delta_minor": input.DeltaMinor,
			"status":      adjStatus,
		},
	})
}

// CustomerRespondAdjustment lets a customer approve or reject a pending merchant price increase.
func (h Handler) CustomerRespondAdjustment(w http.ResponseWriter, req *http.Request) {
	orderID := chi.URLParam(req, "id")
	adjID := chi.URLParam(req, "adjId")
	if !httpx.ValidUUID(orderID) || !httpx.ValidUUID(adjID) {
		httpx.Error(w, 400, "invalid identifier")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Action string `json:"action"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Action != "approve" && input.Action != "reject") {
		httpx.Error(w, 400, "action must be approve or reject")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var delta int64
	var adjStatus string
	err = tx.QueryRowContext(req.Context(), `SELECT pa.amount_minor,pa.status
		FROM commerce.price_adjustments pa
		JOIN commerce.orders o ON o.id=pa.order_id
		JOIN commerce.order_groups g ON g.id=o.order_group_id
		WHERE pa.id=$1::uuid AND pa.order_id=$2::uuid AND g.customer_id=$3::uuid
		FOR UPDATE OF pa, o`, adjID, orderID, user.ID).Scan(&delta, &adjStatus)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "price adjustment not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if adjStatus != "pending_approval" {
		httpx.Error(w, 409, "price adjustment has already been decided")
		return
	}
	nextStatus := "rejected"
	if input.Action == "approve" {
		nextStatus = "applied"
		if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.orders
			SET total_minor=GREATEST(total_minor+$1,0), price_adjustment_minor=price_adjustment_minor+$1, updated_at=now()
			WHERE id=$2::uuid`, delta, orderID); err != nil {
			unavailable(w)
			return
		}
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.price_adjustments
		SET status=$1, approved_by=$2::uuid WHERE id=$3::uuid`, nextStatus, user.ID, adjID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": adjID, "status": nextStatus}})
}

// AdminRevertAdjustment reverts an applied adjustment and restores the order total.
func (h Handler) AdminRevertAdjustment(w http.ResponseWriter, req *http.Request) {
	adjID := chi.URLParam(req, "adjId")
	if !httpx.ValidUUID(adjID) {
		httpx.Error(w, 400, "invalid adjustment id")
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

	var orderID, status string
	var delta int64
	err = tx.QueryRowContext(req.Context(), `SELECT order_id::text,amount_minor,status
		FROM commerce.price_adjustments WHERE id=$1::uuid FOR UPDATE`, adjID).Scan(&orderID, &delta, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "adjustment not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if status != "applied" {
		httpx.Error(w, 409, "only applied adjustments can be reverted")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.orders
		SET total_minor=GREATEST(total_minor-$1,0), price_adjustment_minor=price_adjustment_minor-$1, updated_at=now()
		WHERE id=$2::uuid`, delta, orderID); err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE commerce.price_adjustments
		SET status='reverted', reverted_at=now(), reverted_by_user_id=$1::uuid WHERE id=$2::uuid`, user.ID, adjID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": adjID, "order_id": orderID, "status": "reverted"}})
}

func (h Handler) AdminGetAdjustmentSettings(w http.ResponseWriter, req *http.Request) {
	tx, err := h.DB.BeginTx(req.Context(), &sql.TxOptions{ReadOnly: true})
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	httpx.Write(w, 200, map[string]any{"success": true, "data": loadAdjustmentSettings(req, tx)})
}

func (h Handler) AdminUpdateAdjustmentSettings(w http.ResponseWriter, req *http.Request) {
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input AdjustmentSettings
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || input.MerchantMaxIncreasePct < 0 || input.MerchantMaxIncreasePct > 100 {
		httpx.Error(w, 400, "invalid adjustment settings")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	pairs := map[string]string{
		"orders.merchant_price_adjust_enabled":        strconv.FormatBool(input.MerchantPriceAdjustEnabled),
		"orders.merchant_max_increase_pct":            strconv.FormatInt(input.MerchantMaxIncreasePct, 10),
		"orders.require_customer_approval_on_increase": strconv.FormatBool(input.RequireCustomerApprovalOnIncrease),
	}
	for k, v := range pairs {
		b, _ := json.Marshal(v)
		if _, err := tx.ExecContext(req.Context(), `INSERT INTO system_settings(key,value,updated_at)
			VALUES($1,$2::jsonb,now()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`, k, b); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": input})
}

func loadAdjustmentSettings(req *http.Request, tx *sql.Tx) AdjustmentSettings {
	cfg := AdjustmentSettings{MerchantPriceAdjustEnabled: true, MerchantMaxIncreasePct: 10, RequireCustomerApprovalOnIncrease: true}
	rows, err := tx.QueryContext(req.Context(), `SELECT key, value #>> '{}' FROM system_settings
		WHERE key IN ('orders.merchant_price_adjust_enabled','orders.merchant_max_increase_pct','orders.require_customer_approval_on_increase')`)
	if err != nil {
		return cfg
	}
	defer rows.Close()
	for rows.Next() {
		var k, v string
		if rows.Scan(&k, &v) == nil {
			switch k {
			case "orders.merchant_price_adjust_enabled":
				cfg.MerchantPriceAdjustEnabled = v == "true"
			case "orders.merchant_max_increase_pct":
				if n, err := strconv.ParseInt(v, 10, 64); err == nil && n >= 0 {
					cfg.MerchantMaxIncreasePct = n
				}
			case "orders.require_customer_approval_on_increase":
				cfg.RequireCustomerApprovalOnIncrease = v == "true"
			}
		}
	}
	return cfg
}
