package payments

import (
	"database/sql"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/httpx"
)

type Handler struct {
	DB            *sql.DB
	WebhookSecret string
	BaseURL       string
}

// PublicMethods lists enabled payment methods for storefront checkout.
func (h Handler) PublicMethods(w http.ResponseWriter, req *http.Request) {
	rows, err := h.DB.QueryContext(req.Context(), `SELECT id::text,code,provider,display_name FROM payments.methods WHERE is_enabled ORDER BY code`)
	if err != nil {
		unavailable(w)
		return
	}
	defer rows.Close()
	type method struct {
		ID          string `json:"id"`
		Code        string `json:"code"`
		Provider    string `json:"provider"`
		DisplayName string `json:"display_name"`
	}
	items := []method{}
	for rows.Next() {
		var m method
		if err := rows.Scan(&m.ID, &m.Code, &m.Provider, &m.DisplayName); err != nil {
			unavailable(w)
			return
		}
		items = append(items, m)
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": items})
}

// InitiateAttempt creates a payment attempt for an existing customer order group.
func (h Handler) InitiateAttempt(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		OrderGroupID string `json:"order_group_id"`
		MethodCode   string `json:"method_code"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !httpx.ValidUUID(input.OrderGroupID) {
		httpx.Error(w, 400, "invalid payment initiation payload")
		return
	}
	code := strings.ToLower(strings.TrimSpace(input.MethodCode))
	if !SupportedProviders[code] {
		httpx.Error(w, 400, "unsupported payment provider")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var groupCurrency string
	var grandTotal int64
	err = tx.QueryRowContext(req.Context(), `SELECT currency,grand_total_minor FROM commerce.order_groups
		WHERE id=$1::uuid AND customer_id=$2::uuid FOR SHARE`, input.OrderGroupID, user.ID).Scan(&groupCurrency, &grandTotal)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "order group not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var methodID, provider string
	var settingsRaw []byte
	err = tx.QueryRowContext(req.Context(), `SELECT id::text,provider,settings FROM payments.methods WHERE code=$1 AND is_enabled FOR SHARE`, code).
		Scan(&methodID, &provider, &settingsRaw)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 409, "payment method is not enabled")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var intentID string
	opKey := "intent:" + input.OrderGroupID + ":" + code
	err = tx.QueryRowContext(req.Context(), `INSERT INTO payments.intents
		(order_group_id,method_id,amount_minor,currency,status,operation_key)
		VALUES($1::uuid,$2::uuid,$3,$4,'pending',$5)
		ON CONFLICT (operation_key) DO UPDATE SET updated_at=now() RETURNING id::text`,
		input.OrderGroupID, methodID, grandTotal, groupCurrency, opKey).Scan(&intentID)
	if err != nil {
		unavailable(w)
		return
	}
	var attemptID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO payments.attempts
		(intent_id,provider,requested_minor,currency,status)
		VALUES($1::uuid,$2,$3,$4,'started') RETURNING id::text`,
		intentID, provider, grandTotal, groupCurrency).Scan(&attemptID)
	if err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}

	result := map[string]any{
		"intent_id":    intentID,
		"attempt_id":   attemptID,
		"provider":     provider,
		"amount_minor": grandTotal,
		"currency":     groupCurrency,
	}
	if gw, ok := GetGateway(provider); ok {
		var settings map[string]any
		if len(settingsRaw) > 0 {
			_ = json.Unmarshal(settingsRaw, &settings)
		}
		if settings == nil {
			settings = map[string]any{}
		}
		sess, gwErr := gw.CreateSession(req.Context(), settings, SessionRequest{
			AttemptID:   attemptID,
			AmountMinor: grandTotal,
			Currency:    groupCurrency,
			OrderRef:    input.OrderGroupID,
			CustomerID:  user.ID,
			CallbackURL: h.BaseURL + "/api/v1/payments/webhooks/" + provider,
			SuccessURL:  h.BaseURL + "/checkout/success?attempt=" + attemptID,
			FailURL:     h.BaseURL + "/checkout/fail?attempt=" + attemptID,
			CancelURL:   h.BaseURL + "/checkout/cancel?attempt=" + attemptID,
		})
		if gwErr != nil {
			httpx.Error(w, 502, "payment gateway error")
			return
		}
		result["redirect_url"] = sess.RedirectURL
		result["provider_session_id"] = sess.ProviderSessionID
	}

	httpx.Write(w, 201, map[string]any{"success": true, "data": result})
}

// SubmitOfflineProof attaches a manual payment receipt to a pending intent.
func (h Handler) SubmitOfflineProof(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		IntentID  string `json:"intent_id"`
		AssetID   string `json:"asset_id"`
		Reference string `json:"reference"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF ||
		!httpx.ValidUUID(input.IntentID) || !httpx.ValidUUID(input.AssetID) {
		httpx.Error(w, 400, "invalid offline payment proof")
		return
	}
	var proofID string
	err := h.DB.QueryRowContext(req.Context(), `INSERT INTO payments.manual_proofs
		(intent_id,asset_id,reference,submitted_by)
		SELECT pi.id,$2::uuid,$3,$4::uuid
		FROM payments.intents pi JOIN commerce.order_groups g ON g.id=pi.order_group_id
		WHERE pi.id=$1::uuid AND g.customer_id=$4::uuid
		RETURNING id::text`,
		input.IntentID, input.AssetID, strings.TrimSpace(input.Reference), user.ID).Scan(&proofID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "payment intent not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 201, map[string]any{"success": true, "data": map[string]any{"id": proofID, "status": "pending"}})
}

// Webhook processes idempotent signed provider callbacks and records captures.
func (h Handler) Webhook(w http.ResponseWriter, req *http.Request) {
	provider := strings.ToLower(strings.TrimSpace(chi.URLParam(req, "provider")))
	if !SupportedProviders[provider] {
		httpx.Error(w, 404, "unknown provider")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 64<<10)
	raw, err := io.ReadAll(req.Body)
	if err != nil {
		httpx.Error(w, 400, "invalid webhook payload")
		return
	}

	var input struct {
		EventID           string
		EventType         string
		AttemptID         string
		ProviderReference string
		AmountMinor       int64
		Currency          string
	}

	if gw, ok := GetGateway(provider); ok {
		var settingsRaw []byte
		_ = h.DB.QueryRowContext(req.Context(), `SELECT settings FROM payments.methods WHERE provider=$1 AND is_enabled LIMIT 1`, provider).Scan(&settingsRaw)
		var settings map[string]any
		if len(settingsRaw) > 0 {
			_ = json.Unmarshal(settingsRaw, &settings)
		}
		if settings == nil {
			settings = map[string]any{}
		}
		hdrs := map[string]string{}
		for k := range req.Header {
			hdrs[strings.ToLower(k)] = req.Header.Get(k)
		}
		evt, gwErr := gw.VerifyCallback(req.Context(), settings, raw, hdrs)
		if gwErr != nil {
			httpx.Error(w, 400, "callback verification failed")
			return
		}
		if !evt.IsSuccess {
			httpx.Write(w, 200, map[string]any{"success": true, "status": "not_captured"})
			return
		}
		input.EventID = evt.EventID
		input.EventType = evt.EventType
		input.AttemptID = evt.AttemptID
		input.ProviderReference = evt.ProviderReference
		input.AmountMinor = evt.AmountMinor
		input.Currency = evt.Currency
	} else {
		if !VerifyHMACSHA256(h.WebhookSecret, raw, req.Header.Get("X-Webhook-Signature")) {
			httpx.Error(w, 401, "invalid webhook signature")
			return
		}
		var generic struct {
			EventID           string `json:"event_id"`
			EventType         string `json:"event_type"`
			AttemptID         string `json:"attempt_id"`
			ProviderReference string `json:"provider_reference"`
			AmountMinor       int64  `json:"amount_minor"`
			Currency          string `json:"currency"`
		}
		if json.Unmarshal(raw, &generic) != nil || strings.TrimSpace(generic.EventID) == "" || !httpx.ValidUUID(generic.AttemptID) || generic.AmountMinor <= 0 {
			httpx.Error(w, 400, "invalid webhook event fields")
			return
		}
		input.EventID = generic.EventID
		input.EventType = generic.EventType
		input.AttemptID = generic.AttemptID
		input.ProviderReference = generic.ProviderReference
		input.AmountMinor = generic.AmountMinor
		input.Currency = generic.Currency
	}

	if strings.TrimSpace(input.EventID) == "" || strings.TrimSpace(input.AttemptID) == "" || input.AmountMinor <= 0 {
		httpx.Error(w, 400, "invalid webhook event fields")
		return
	}

	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()

	var eventID string
	err = tx.QueryRowContext(req.Context(), `INSERT INTO payments.provider_events
		(provider,provider_event_id,event_type,attempt_id,payload_sha256,verified,processed_at)
		VALUES($1,$2,$3,$4::uuid,$5,true,now())
		ON CONFLICT (provider,provider_event_id) DO NOTHING RETURNING id::text`,
		provider, input.EventID, input.EventType, input.AttemptID, PayloadHash(raw)).Scan(&eventID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Write(w, 200, map[string]any{"success": true, "replayed": true})
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	var intentID string
	err = tx.QueryRowContext(req.Context(), `UPDATE payments.attempts
		SET status='captured', provider_reference=$1, completed_at=now()
		WHERE id=$2::uuid RETURNING intent_id::text`, input.ProviderReference, input.AttemptID).Scan(&intentID)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "payment attempt not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `INSERT INTO payments.captures
		(attempt_id,provider,provider_reference,amount_minor,currency,captured_at)
		VALUES($1::uuid,$2,$3,$4,$5,now()) ON CONFLICT (provider,provider_reference) DO NOTHING`,
		input.AttemptID, provider, input.ProviderReference, input.AmountMinor, strings.ToUpper(input.Currency)); err != nil {
		unavailable(w)
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE payments.intents SET status='captured', updated_at=now() WHERE id=$1::uuid`, intentID); err != nil {
		unavailable(w)
		return
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "event_id": eventID})
}

// AdminToggleMethod enables or disables a payment gateway method with audit logging.
func (h Handler) AdminToggleMethod(w http.ResponseWriter, req *http.Request) {
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Code      string `json:"code"`
		IsEnabled bool   `json:"is_enabled"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || !SupportedProviders[strings.ToLower(input.Code)] {
		httpx.Error(w, 400, "invalid payment method toggle")
		return
	}
	code := strings.ToLower(strings.TrimSpace(input.Code))
	res, err := h.DB.ExecContext(req.Context(), `UPDATE payments.methods SET is_enabled=$1, updated_at=now() WHERE code=$2`, input.IsEnabled, code)
	if err != nil {
		unavailable(w)
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		httpx.Error(w, 404, "payment method not found")
		return
	}
	_, _ = h.DB.ExecContext(req.Context(), `INSERT INTO audit_logs(actor_id,action,entity_type,entity_id,metadata)
		VALUES($1::uuid,'payment_method.toggled','payment_method',$2,jsonb_build_object('is_enabled',$3))`,
		user.ID, code, input.IsEnabled)
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"code": code, "is_enabled": input.IsEnabled}})
}

// AdminReviewOfflineProof approves or rejects a manual payment proof.
func (h Handler) AdminReviewOfflineProof(w http.ResponseWriter, req *http.Request) {
	id := chi.URLParam(req, "id")
	if !httpx.ValidUUID(id) {
		httpx.Error(w, 400, "invalid proof id")
		return
	}
	user, ok := identity.UserFromContext(req.Context())
	if !ok {
		httpx.Error(w, 401, "unauthorized")
		return
	}
	req.Body = http.MaxBytesReader(w, req.Body, 4<<10)
	var input struct {
		Decision string `json:"decision"`
	}
	dec := json.NewDecoder(req.Body)
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF || (input.Decision != "approved" && input.Decision != "rejected") {
		httpx.Error(w, 400, "decision must be approved or rejected")
		return
	}
	tx, err := h.DB.BeginTx(req.Context(), nil)
	if err != nil {
		unavailable(w)
		return
	}
	defer tx.Rollback()
	var intentID, status string
	err = tx.QueryRowContext(req.Context(), `SELECT intent_id::text,status FROM payments.manual_proofs WHERE id=$1::uuid FOR UPDATE`, id).
		Scan(&intentID, &status)
	if errors.Is(err, sql.ErrNoRows) {
		httpx.Error(w, 404, "offline proof not found")
		return
	}
	if err != nil {
		unavailable(w)
		return
	}
	if status != "pending" {
		httpx.Error(w, 409, "offline proof already reviewed")
		return
	}
	if _, err := tx.ExecContext(req.Context(), `UPDATE payments.manual_proofs SET status=$1, reviewed_by=$2::uuid, reviewed_at=now() WHERE id=$3::uuid`,
		input.Decision, user.ID, id); err != nil {
		unavailable(w)
		return
	}
	if input.Decision == "approved" {
		if _, err := tx.ExecContext(req.Context(), `UPDATE payments.intents SET status='captured', updated_at=now() WHERE id=$1::uuid`, intentID); err != nil {
			unavailable(w)
			return
		}
	}
	if err := tx.Commit(); err != nil {
		unavailable(w)
		return
	}
	httpx.Write(w, 200, map[string]any{"success": true, "data": map[string]any{"id": id, "status": input.Decision}})
}

func unavailable(w http.ResponseWriter) { httpx.Error(w, 503, "payments unavailable") }
