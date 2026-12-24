-- Operational detail tables without additional order or payment sources of truth.
CREATE TABLE sellers.payout_destinations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid NOT NULL REFERENCES sellers.profiles(id) ON DELETE RESTRICT,
    method_code text NOT NULL,
    display_label text NOT NULL,
    encrypted_details bytea NOT NULL,
    encryption_key_version text NOT NULL,
    is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX sellers_default_payout_destination ON sellers.payout_destinations (seller_id) WHERE is_default;
CREATE TABLE sellers.commission_adjustments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    commission_id uuid NOT NULL REFERENCES sellers.commissions(id) ON DELETE RESTRICT,
    delta_minor bigint NOT NULL CHECK (delta_minor <> 0),
    reason text NOT NULL, operation_key text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sellers_commission_adjustments_idx ON sellers.commission_adjustments (commission_id, created_at DESC);

CREATE TABLE riders.cancel_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id uuid NOT NULL REFERENCES riders.jobs(id) ON DELETE RESTRICT,
    rider_id uuid NOT NULL REFERENCES riders.profiles(id) ON DELETE RESTRICT,
    reason text NOT NULL, status text NOT NULL DEFAULT 'requested',
    reviewed_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    requested_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz
);
CREATE UNIQUE INDEX riders_one_open_cancel_request ON riders.cancel_requests (job_id) WHERE status = 'requested';
CREATE TABLE riders.earning_adjustments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    earning_id uuid NOT NULL REFERENCES riders.earnings(id) ON DELETE RESTRICT,
    delta_minor bigint NOT NULL CHECK (delta_minor <> 0),
    reason text NOT NULL, operation_key text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX riders_earning_adjustments_idx ON riders.earning_adjustments (earning_id, created_at DESC);

CREATE TABLE shipping.pickup_addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    label text NOT NULL, contact_name text NOT NULL, phone text NOT NULL,
    address_text text NOT NULL,
    city_id uuid REFERENCES geo.cities(id) ON DELETE RESTRICT,
    is_default boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX shipping_one_default_pickup_address ON shipping.pickup_addresses (shop_id) WHERE is_default;

CREATE TABLE couriers.pickup_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_id uuid NOT NULL UNIQUE REFERENCES couriers.operations(id) ON DELETE RESTRICT,
    pickup_address_id uuid REFERENCES shipping.pickup_addresses(id) ON DELETE RESTRICT,
    requested_for date, provider_reference text,
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE couriers.return_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_id uuid NOT NULL UNIQUE REFERENCES couriers.operations(id) ON DELETE RESTRICT,
    shipment_id uuid NOT NULL REFERENCES couriers.shipments(id) ON DELETE RESTRICT,
    reason text, provider_reference text,
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX couriers_return_shipment_idx ON couriers.return_requests (shipment_id, created_at DESC);
CREATE TABLE couriers.parcel_state_snapshots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id uuid NOT NULL REFERENCES couriers.integrations(id) ON DELETE RESTRICT,
    state_code text NOT NULL,
    parcel_count bigint NOT NULL CHECK (parcel_count >= 0),
    cod_minor bigint NOT NULL DEFAULT 0 CHECK (cod_minor >= 0),
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    observed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX couriers_state_snapshot_idx ON couriers.parcel_state_snapshots (integration_id, observed_at DESC);
