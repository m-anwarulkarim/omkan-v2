-- Addon domains and operational records; disbursement remains owned by payments.
CREATE SCHEMA IF NOT EXISTS affiliate;
CREATE SCHEMA IF NOT EXISTS auction;
CREATE SCHEMA IF NOT EXISTS preorder;
CREATE SCHEMA IF NOT EXISTS sourcing;
CREATE SCHEMA IF NOT EXISTS classified;
CREATE SCHEMA IF NOT EXISTS ai;
CREATE SCHEMA IF NOT EXISTS admin;

CREATE TABLE commerce.pos_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    opened_by uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    closed_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    opening_cash_minor bigint NOT NULL DEFAULT 0 CHECK (opening_cash_minor >= 0),
    closing_cash_minor bigint CHECK (closing_cash_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    opened_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz,
    CHECK (closed_at IS NULL OR closed_at > opened_at)
);
ALTER TABLE commerce.orders ADD COLUMN pos_session_id uuid REFERENCES commerce.pos_sessions(id) ON DELETE RESTRICT;
CREATE TABLE marketing.coupon_entitlements (
    coupon_id uuid NOT NULL REFERENCES marketing.coupons(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    granted_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz,
    PRIMARY KEY (coupon_id, user_id)
);

CREATE TABLE affiliate.profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL UNIQUE REFERENCES identity.users(id) ON DELETE RESTRICT,
    referral_code text NOT NULL UNIQUE,
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE affiliate.links (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    affiliate_id uuid NOT NULL REFERENCES affiliate.profiles(id) ON DELETE RESTRICT,
    target_url text NOT NULL, code text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE affiliate.referrals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    affiliate_id uuid NOT NULL REFERENCES affiliate.profiles(id) ON DELETE RESTRICT,
    link_id uuid REFERENCES affiliate.links(id) ON DELETE RESTRICT,
    referred_user_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    order_group_id uuid UNIQUE REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    source_event_key text NOT NULL UNIQUE,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE affiliate.commissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    referral_id uuid NOT NULL UNIQUE REFERENCES affiliate.referrals(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'pending',
    accrued_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE affiliate.payout_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    affiliate_id uuid NOT NULL REFERENCES affiliate.profiles(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'requested',
    requested_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auction.listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
    reserve_minor bigint CHECK (reserve_minor >= 0),
    minimum_increment_minor bigint NOT NULL DEFAULT 1 CHECK (minimum_increment_minor > 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'draft',
    winner_bid_id uuid,
    CHECK (ends_at > starts_at)
);
CREATE TABLE auction.bids (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    listing_id uuid NOT NULL REFERENCES auction.listings(id) ON DELETE RESTRICT,
    bidder_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    operation_key text NOT NULL UNIQUE,
    placed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auction_bids_rank_idx ON auction.bids (listing_id, amount_minor DESC, placed_at);
ALTER TABLE auction.listings ADD CONSTRAINT auction_listing_winner_fk FOREIGN KEY (winner_bid_id) REFERENCES auction.bids(id) ON DELETE RESTRICT;

CREATE TABLE preorder.campaigns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE RESTRICT,
    starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
    deposit_minor bigint NOT NULL DEFAULT 0 CHECK (deposit_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'draft',
    CHECK (ends_at > starts_at)
);
CREATE TABLE preorder.reservations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES preorder.campaigns(id) ON DELETE RESTRICT,
    customer_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    order_group_id uuid UNIQUE REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    quantity integer NOT NULL CHECK (quantity > 0),
    operation_key text NOT NULL UNIQUE,
    status text NOT NULL DEFAULT 'reserved',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE preorder.payment_links (
    reservation_id uuid NOT NULL REFERENCES preorder.reservations(id) ON DELETE RESTRICT,
    payment_intent_id uuid NOT NULL UNIQUE REFERENCES payments.intents(id) ON DELETE RESTRICT,
    purpose text NOT NULL CHECK (purpose IN ('deposit','balance')),
    PRIMARY KEY (reservation_id, purpose)
);

CREATE TABLE sourcing.external_orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    customer_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    provider text NOT NULL,
    external_reference text,
    request_key text NOT NULL UNIQUE,
    quote_snapshot jsonb NOT NULL,
    status text NOT NULL DEFAULT 'requested',
    linked_order_group_id uuid UNIQUE REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX sourcing_provider_reference_unique ON sourcing.external_orders (provider, external_reference) WHERE external_reference IS NOT NULL;

CREATE TABLE classified.packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, product_limit integer NOT NULL CHECK (product_limit >= 0),
    duration_days integer NOT NULL CHECK (duration_days > 0),
    price_minor bigint NOT NULL CHECK (price_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT
);
CREATE TABLE classified.entitlements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    customer_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    package_id uuid NOT NULL REFERENCES classified.packages(id) ON DELETE RESTRICT,
    payment_intent_id uuid REFERENCES payments.intents(id) ON DELETE RESTRICT,
    starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
    CHECK (ends_at > starts_at)
);
CREATE TABLE classified.listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    customer_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    entitlement_id uuid REFERENCES classified.entitlements(id) ON DELETE RESTRICT,
    title text NOT NULL, description text,
    price_minor bigint CHECK (price_minor >= 0),
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ai.prompts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, prompt_template text NOT NULL,
    is_enabled boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ai.usage_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    prompt_id uuid REFERENCES ai.prompts(id) ON DELETE RESTRICT,
    provider text NOT NULL, model text NOT NULL,
    input_tokens integer CHECK (input_tokens >= 0),
    output_tokens integer CHECK (output_tokens >= 0),
    cost_minor bigint CHECK (cost_minor >= 0),
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    request_key text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_usage_user_time_idx ON ai.usage_logs (user_id, created_at DESC);

CREATE TABLE admin.setting_revisions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key text NOT NULL REFERENCES system_settings(key) ON DELETE RESTRICT,
    previous_value jsonb, new_value jsonb NOT NULL,
    changed_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_setting_revisions_key_idx ON admin.setting_revisions (setting_key, changed_at DESC);
CREATE TABLE admin.export_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    requested_by uuid NOT NULL REFERENCES identity.users(id) ON DELETE RESTRICT,
    export_type text NOT NULL, filters jsonb NOT NULL DEFAULT '{}'::jsonb,
    status text NOT NULL DEFAULT 'queued',
    asset_id uuid REFERENCES media_assets(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
);
CREATE INDEX admin_export_jobs_user_idx ON admin.export_jobs (requested_by, created_at DESC);
