-- Payment settlement is separate from order state and wallet/points ownership.
CREATE SCHEMA IF NOT EXISTS payments;
CREATE SCHEMA IF NOT EXISTS loyalty;
CREATE SCHEMA IF NOT EXISTS refunds;

CREATE TABLE payments.methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, provider text NOT NULL,
    display_name text NOT NULL, is_enabled boolean NOT NULL DEFAULT false,
    secret_reference text, settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payments.intents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_group_id uuid NOT NULL REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    method_id uuid REFERENCES payments.methods(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'pending',
    operation_key text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_intents_group_idx ON payments.intents (order_group_id, created_at DESC);
CREATE TABLE payments.attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    intent_id uuid NOT NULL REFERENCES payments.intents(id) ON DELETE RESTRICT,
    provider text NOT NULL, provider_reference text,
    requested_minor bigint NOT NULL CHECK (requested_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'started',
    error_code text, started_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
CREATE UNIQUE INDEX payments_attempt_provider_ref_unique ON payments.attempts (provider, provider_reference) WHERE provider_reference IS NOT NULL;
CREATE INDEX payments_attempt_intent_idx ON payments.attempts (intent_id, started_at DESC);
CREATE TABLE payments.provider_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    provider text NOT NULL, provider_event_id text NOT NULL,
    event_type text NOT NULL, attempt_id uuid REFERENCES payments.attempts(id) ON DELETE RESTRICT,
    payload_sha256 char(64) NOT NULL,
    verified boolean NOT NULL DEFAULT false,
    received_at timestamptz NOT NULL DEFAULT now(), processed_at timestamptz,
    UNIQUE (provider, provider_event_id)
);
CREATE TABLE payments.captures (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id uuid NOT NULL REFERENCES payments.attempts(id) ON DELETE RESTRICT,
    provider text NOT NULL, provider_reference text NOT NULL,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    captured_at timestamptz NOT NULL,
    UNIQUE (provider, provider_reference)
);
CREATE INDEX payments_captures_attempt_idx ON payments.captures (attempt_id);
CREATE TABLE payments.manual_proofs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    intent_id uuid NOT NULL REFERENCES payments.intents(id) ON DELETE RESTRICT,
    asset_id uuid NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
    reference text, submitted_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    status text NOT NULL DEFAULT 'pending',
    reviewed_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    reviewed_at timestamptz,
    submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payments.disbursements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_domain text NOT NULL,
    source_request_id uuid NOT NULL,
    recipient_user_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    provider text, provider_reference text,
    status text NOT NULL DEFAULT 'pending',
    approved_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz,
    UNIQUE (source_domain, source_request_id)
);
CREATE UNIQUE INDEX payments_disbursement_provider_ref_unique ON payments.disbursements (provider, provider_reference) WHERE provider IS NOT NULL AND provider_reference IS NOT NULL;
CREATE INDEX payments_disbursements_status_idx ON payments.disbursements (status, created_at DESC);

CREATE TABLE loyalty.wallet_entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    delta_minor bigint NOT NULL CHECK (delta_minor <> 0),
    reason text NOT NULL, source_domain text NOT NULL, source_id text NOT NULL,
    operation_key text NOT NULL UNIQUE,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loyalty_wallet_user_time_idx ON loyalty.wallet_entries (user_id, currency, occurred_at DESC);
CREATE TABLE loyalty.point_entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    delta_points bigint NOT NULL CHECK (delta_points <> 0),
    reason text NOT NULL, source_domain text NOT NULL, source_id text NOT NULL,
    operation_key text NOT NULL UNIQUE,
    expires_at timestamptz, occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loyalty_points_user_time_idx ON loyalty.point_entries (user_id, occurred_at DESC);

CREATE TABLE refunds.reasons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, label text NOT NULL,
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE refunds.requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_item_id uuid NOT NULL REFERENCES commerce.order_items(id) ON DELETE RESTRICT,
    requester_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    reason_id uuid REFERENCES refunds.reasons(id) ON DELETE RESTRICT,
    quantity integer NOT NULL CHECK (quantity > 0),
    requested_minor bigint NOT NULL CHECK (requested_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'requested',
    notes text, requested_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz,
    decided_by uuid REFERENCES identity.users(id) ON DELETE SET NULL
);
CREATE INDEX refunds_requests_item_idx ON refunds.requests (order_item_id, requested_at DESC);
CREATE INDEX refunds_requests_status_idx ON refunds.requests (status, requested_at DESC);
CREATE TABLE refunds.events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL REFERENCES refunds.requests(id) ON DELETE RESTRICT,
    event_type text NOT NULL, operation_key text NOT NULL UNIQUE,
    actor_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payments.refund_transfers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    refund_request_id uuid NOT NULL UNIQUE REFERENCES refunds.requests(id) ON DELETE RESTRICT,
    original_capture_id uuid REFERENCES payments.captures(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    provider text, provider_reference text,
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
CREATE UNIQUE INDEX payments_refund_provider_ref_unique ON payments.refund_transfers (provider, provider_reference) WHERE provider IS NOT NULL AND provider_reference IS NOT NULL;
