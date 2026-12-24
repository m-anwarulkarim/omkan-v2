package catalog

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"math"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

func (h Handler) SellerAdjustStock(w http.ResponseWriter, req *http.Request) {
	h.adjustStock(w, req, true)
}
func (h Handler) AdminAdjustStock(w http.ResponseWriter, req *http.Request) {
	h.adjustStock(w, req, false)
}

func (h Handler) adjustStock(w http.ResponseWriter, req *http.Request, sellerOnly bool) {
	id := chi.URLParam(req, "variantID")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid variant id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	key := strings.TrimSpace(req.Header.Get("Idempotency-Key"))
	if !httpx.ValidIdempotencyKey(key) {
		httpx.Error(w, 400, "Idempotency-Key must be 16 to 128 safe characters")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Delta  int64  `json:"delta"`
		Reason string `json:"reason"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		httpx.Error(w, 400, "invalid stock adjustment")
		return
	}
	input.Reason = strings.TrimSpace(input.Reason)
	if input.Delta == 0 || input.Delta > 1_000_000_000 || input.Delta < -1_000_000_000 || len(input.Reason) < 3 || len(input.Reason) > 200 {
		httpx.Error(w, 400, "invalid stock delta or reason")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var onHand, reserved int64
	err = tx.QueryRowContext(req.Context(), `SELECT b.on_hand,b.reserved FROM catalog.inventory_balances b
        JOIN catalog.variants v ON v.id=b.variant_id JOIN catalog.products p ON p.id=v.product_id
        LEFT JOIN sellers.shops sh ON sh.id=p.shop_id LEFT JOIN sellers.profiles sp ON sp.id=sh.seller_id
        WHERE b.variant_id=$1::uuid AND p.deleted_at IS NULL
        AND ($2::boolean=false OR (sp.user_id=$3::uuid AND sp.verification_status='approved' AND sh.status='active'))
        FOR UPDATE OF b`, id, sellerOnly, user.ID).Scan(&onHand, &reserved)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "variant not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	operationKey := "stock:" + id + ":" + key
	var movementID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO catalog.stock_movements
        (variant_id,delta,reason,source_type,source_id,operation_key,actor_id)
        VALUES($1::uuid,$2,$3,'manual',$4,$5,$6::uuid)
        ON CONFLICT(operation_key) DO NOTHING RETURNING id::text`, id, input.Delta, input.Reason, user.ID, operationKey, user.ID).Scan(&movementID)
	if errors.Is(err, sql.ErrNoRows) {
		var previousDelta int64
		var previousVariant, previousReason string
		err = tx.QueryRowContext(req.Context(), `SELECT variant_id::text,delta,reason FROM catalog.stock_movements
            WHERE operation_key=$1`, operationKey).Scan(&previousVariant, &previousDelta, &previousReason)
		if err != nil {
			unavailable(w)
			return
		}
		if previousVariant != id || previousDelta != input.Delta || previousReason != input.Reason {
			httpx.Error(w, 409, "idempotency key was used with different data")
			return
		}
		httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"variant_id": id, "on_hand": onHand, "reserved": reserved, "replayed": true}})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if (input.Delta > 0 && onHand > math.MaxInt64-input.Delta) || onHand+input.Delta < reserved || onHand+input.Delta < 0 {
		httpx.Error(w, 409, "stock cannot fall below reserved quantity or exceed the limit")
		return
	}
	var newOnHand int64
	err = tx.QueryRowContext(req.Context(), `UPDATE catalog.inventory_balances SET on_hand=on_hand+$1,updated_at=now()
        WHERE variant_id=$2::uuid RETURNING on_hand`, input.Delta, id).Scan(&newOnHand)
	if err != nil {
		unavailable(w)
		return
	}
	if err = tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"variant_id": id, "on_hand": newOnHand, "reserved": reserved, "movement_id": movementID}})
}
