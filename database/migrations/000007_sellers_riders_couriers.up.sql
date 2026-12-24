-- Seller entitlement, rider work and external courier state remain distinct.
CREATE SCHEMA IF NOT EXISTS riders;
CREATE SCHEMA IF NOT EXISTS couriers;

CREATE TABLE sellers.packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, name text NOT NULL,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    price_minor bigint NOT NULL CHECK (price_minor >= 0),
    duration_days integer NOT NULL CHECK (duration_days > 0),
    product_limit integer CHECK (product_limit >= 0),
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE sellers.subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid NOT NULL REFERENCES sellers.profiles(id) ON DELETE RESTRICT,
    package_id uuid NOT NULL REFERENCES sellers.packages(id) ON DELETE RESTRICT,
    payment_intent_id uuid REFERENCES payments.intents(id) ON DELETE RESTRICT,
    starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    CHECK (ends_at > starts_at)
);
CREATE INDEX sellers_subscriptions_seller_idx ON sellers.subscriptions (seller_id, ends_at DESC);
CREATE TABLE sellers.commissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid NOT NULL REFERENCES sellers.profiles(id) ON DELETE RESTRICT,
    order_item_id uuid NOT NULL UNIQUE REFERENCES commerce.order_items(id) ON DELETE RESTRICT,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    gross_minor bigint NOT NULL CHECK (gross_minor >= 0),
    commission_minor bigint NOT NULL CHECK (commission_minor >= 0),
    seller_earning_minor bigint NOT NULL CHECK (seller_earning_minor >= 0),
    occurred_at timestamptz NOT NULL DEFAULT now(),
    CHECK (gross_minor = commission_minor + seller_earning_minor)
);
CREATE INDEX sellers_commissions_seller_idx ON sellers.commissions (seller_id, occurred_at DESC);
CREATE TABLE sellers.payout_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid NOT NULL REFERENCES sellers.profiles(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'requested',
    requested_at timestamptz NOT NULL DEFAULT now(), approved_at timestamptz,
    approved_by uuid REFERENCES identity.users(id) ON DELETE SET NULL
);
CREATE INDEX sellers_payout_requests_status_idx ON sellers.payout_requests (status, requested_at DESC);

CREATE TABLE riders.profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL UNIQUE REFERENCES identity.users(id) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'pending',
    vehicle_type text, service_area_id uuid REFERENCES geo.areas(id) ON DELETE RESTRICT,
    verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE riders.jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    rider_id uuid REFERENCES riders.profiles(id) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'unassigned',
    assigned_at timestamptz, picked_up_at timestamptz, delivered_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX riders_one_active_job_per_order ON riders.jobs (order_id) WHERE status NOT IN ('cancelled','failed','completed');
CREATE INDEX riders_jobs_rider_status_idx ON riders.jobs (rider_id, status, created_at DESC);
CREATE TABLE riders.job_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id uuid NOT NULL REFERENCES riders.jobs(id) ON DELETE RESTRICT,
    event_type text NOT NULL, operation_key text NOT NULL UNIQUE,
    actor_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX riders_job_events_job_idx ON riders.job_events (job_id, occurred_at DESC);
CREATE TABLE riders.cod_collections (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    job_id uuid NOT NULL UNIQUE REFERENCES riders.jobs(id) ON DELETE RESTRICT,
    rider_id uuid NOT NULL REFERENCES riders.profiles(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    operation_key text NOT NULL UNIQUE,
    collected_at timestamptz NOT NULL DEFAULT now(),
    settled_at timestamptz
);
CREATE TABLE riders.earnings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id uuid NOT NULL UNIQUE REFERENCES riders.jobs(id) ON DELETE RESTRICT,
    rider_id uuid NOT NULL REFERENCES riders.profiles(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    operation_key text NOT NULL UNIQUE,
    earned_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX riders_earnings_rider_idx ON riders.earnings (rider_id, earned_at DESC);
CREATE TABLE riders.payout_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    rider_id uuid NOT NULL REFERENCES riders.profiles(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'requested',
    requested_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE couriers.integrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    provider text NOT NULL UNIQUE,
    is_enabled boolean NOT NULL DEFAULT false,
    secret_reference text,
    settings jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE couriers.shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    integration_id uuid NOT NULL REFERENCES couriers.integrations(id) ON DELETE RESTRICT,
    booking_key text NOT NULL UNIQUE,
    provider_invoice text,
    consignment_id text, tracking_code text,
    status text NOT NULL DEFAULT 'pending',
    cod_minor bigint NOT NULL DEFAULT 0 CHECK (cod_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    recipient_snapshot jsonb NOT NULL,
    booked_at timestamptz, last_checked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX couriers_invoice_unique ON couriers.shipments (integration_id, provider_invoice) WHERE provider_invoice IS NOT NULL;
CREATE UNIQUE INDEX couriers_consignment_unique ON couriers.shipments (integration_id, consignment_id) WHERE consignment_id IS NOT NULL;
CREATE UNIQUE INDEX couriers_one_open_shipment ON couriers.shipments (order_id, integration_id) WHERE status NOT IN ('cancelled','failed','returned');
CREATE INDEX couriers_shipments_order_idx ON couriers.shipments (order_id, created_at DESC);
CREATE INDEX couriers_shipments_status_idx ON couriers.shipments (integration_id, status, created_at DESC);
CREATE TABLE couriers.shipment_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id uuid NOT NULL REFERENCES couriers.shipments(id) ON DELETE RESTRICT,
    provider_event_id text, status text NOT NULL,
    return_status text, payload jsonb,
    observed_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX couriers_event_unique ON couriers.shipment_events (shipment_id, provider_event_id) WHERE provider_event_id IS NOT NULL;
CREATE INDEX couriers_events_shipment_time_idx ON couriers.shipment_events (shipment_id, observed_at DESC);
CREATE TABLE couriers.operations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES couriers.integrations(id) ON DELETE RESTRICT,
    shipment_id uuid REFERENCES couriers.shipments(id) ON DELETE RESTRICT,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    operation_type text NOT NULL,
    operation_key text NOT NULL UNIQUE,
    remote_id text, status text NOT NULL DEFAULT 'pending',
    request_snapshot jsonb, response_snapshot jsonb,
    requested_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
CREATE INDEX couriers_operations_type_idx ON couriers.operations (integration_id, operation_type, created_at DESC);
CREATE TABLE couriers.finance_snapshots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES couriers.integrations(id) ON DELETE RESTRICT,
    balance_minor bigint,
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    provider_payload jsonb,
    observed_at timestamptz NOT NULL DEFAULT now()
);
