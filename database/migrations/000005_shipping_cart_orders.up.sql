-- Shipping owns rates; orders own accepted price snapshots and fulfillment state.
CREATE SCHEMA IF NOT EXISTS shipping;
CREATE SCHEMA IF NOT EXISTS marketing;
CREATE SCHEMA IF NOT EXISTS commerce;

CREATE TABLE shipping.carriers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL UNIQUE, name text NOT NULL, is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE shipping.carrier_ranges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    carrier_id uuid NOT NULL REFERENCES shipping.carriers(id) ON DELETE CASCADE,
    min_grams integer NOT NULL CHECK (min_grams >= 0),
    max_grams integer CHECK (max_grams > min_grams),
    UNIQUE (carrier_id, min_grams)
);
CREATE TABLE shipping.rates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    carrier_id uuid NOT NULL REFERENCES shipping.carriers(id) ON DELETE CASCADE,
    range_id uuid REFERENCES shipping.carrier_ranges(id) ON DELETE CASCADE,
    country_id uuid REFERENCES geo.countries(id) ON DELETE RESTRICT,
    state_id uuid REFERENCES geo.states(id) ON DELETE RESTRICT,
    city_id uuid REFERENCES geo.cities(id) ON DELETE RESTRICT,
    zone_id uuid REFERENCES geo.zones(id) ON DELETE RESTRICT,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
    valid_from timestamptz NOT NULL DEFAULT now(), valid_to timestamptz,
    CHECK (valid_to IS NULL OR valid_to > valid_from)
);
CREATE INDEX shipping_rates_lookup_idx ON shipping.rates (carrier_id, country_id, state_id, city_id, valid_from DESC);
CREATE TABLE shipping.pickup_points (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    shop_id uuid REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    name text NOT NULL, contact_phone text, address_text text NOT NULL,
    city_id uuid REFERENCES geo.cities(id) ON DELETE RESTRICT,
    is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE shipping.box_sizes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, length_mm integer NOT NULL CHECK (length_mm > 0),
    width_mm integer NOT NULL CHECK (width_mm > 0),
    height_mm integer NOT NULL CHECK (height_mm > 0),
    max_weight_grams integer CHECK (max_weight_grams > 0)
);

CREATE TABLE marketing.coupons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    code text NOT NULL, discount_type text NOT NULL CHECK (discount_type IN ('fixed','percent')),
    value_minor bigint, value_percent numeric(7,4),
    currency char(3) REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    minimum_order_minor bigint CHECK (minimum_order_minor >= 0),
    usage_limit integer CHECK (usage_limit >= 0),
    per_customer_limit integer CHECK (per_customer_limit >= 0),
    starts_at timestamptz, ends_at timestamptz,
    status text NOT NULL DEFAULT 'draft',
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((discount_type = 'fixed' AND value_minor IS NOT NULL AND value_minor >= 0 AND currency IS NOT NULL AND value_percent IS NULL)
        OR (discount_type = 'percent' AND value_percent BETWEEN 0 AND 100 AND value_minor IS NULL)),
    CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);
CREATE UNIQUE INDEX marketing_coupon_code_unique ON marketing.coupons (lower(code));

CREATE TABLE commerce.carts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    guest_token_hash char(64),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((customer_id IS NOT NULL) <> (guest_token_hash IS NOT NULL))
);
CREATE UNIQUE INDEX commerce_cart_customer_unique ON commerce.carts (customer_id) WHERE customer_id IS NOT NULL;
CREATE UNIQUE INDEX commerce_cart_guest_unique ON commerce.carts (guest_token_hash) WHERE guest_token_hash IS NOT NULL;
CREATE TABLE commerce.cart_items (
    cart_id uuid NOT NULL REFERENCES commerce.carts(id) ON DELETE CASCADE,
    variant_id uuid NOT NULL REFERENCES catalog.variants(id) ON DELETE RESTRICT,
    quantity integer NOT NULL CHECK (quantity > 0),
    added_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (cart_id, variant_id)
);
CREATE TABLE commerce.cart_coupons (
    cart_id uuid PRIMARY KEY REFERENCES commerce.carts(id) ON DELETE CASCADE,
    coupon_id uuid NOT NULL REFERENCES marketing.coupons(id) ON DELETE RESTRICT,
    selected_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE commerce.checkout_quotes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id uuid REFERENCES commerce.carts(id) ON DELETE SET NULL,
    customer_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    total_minor bigint NOT NULL CHECK (total_minor >= 0),
    snapshot jsonb NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX commerce_quotes_expiry_idx ON commerce.checkout_quotes (expires_at);
CREATE TABLE commerce.order_groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_combined_id bigint UNIQUE,
    customer_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    guest_contact jsonb,
    checkout_quote_id uuid REFERENCES commerce.checkout_quotes(id) ON DELETE RESTRICT,
    checkout_key text NOT NULL UNIQUE,
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    grand_total_minor bigint NOT NULL CHECK (grand_total_minor >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (customer_id IS NOT NULL OR guest_contact IS NOT NULL)
);
CREATE INDEX commerce_order_groups_customer_idx ON commerce.order_groups (customer_id, created_at DESC);
CREATE TABLE commerce.orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_group_id uuid NOT NULL REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    order_number text NOT NULL UNIQUE,
    shop_id uuid REFERENCES sellers.shops(id) ON DELETE RESTRICT,
    order_channel text NOT NULL CHECK (order_channel IN ('web','app','pos','admin','external')),
    status text NOT NULL DEFAULT 'pending',
    fulfillment_status text NOT NULL DEFAULT 'unfulfilled',
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    subtotal_minor bigint NOT NULL CHECK (subtotal_minor >= 0),
    discount_minor bigint NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
    shipping_minor bigint NOT NULL DEFAULT 0 CHECK (shipping_minor >= 0),
    tax_minor bigint NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
    total_minor bigint NOT NULL CHECK (total_minor >= 0),
    shipping_address_snapshot jsonb NOT NULL,
    billing_address_snapshot jsonb,
    shipping_rate_snapshot jsonb,
    customer_note text,
    placed_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz
);
CREATE INDEX commerce_orders_group_idx ON commerce.orders (order_group_id);
CREATE INDEX commerce_orders_shop_status_idx ON commerce.orders (shop_id, status, placed_at DESC);
CREATE INDEX commerce_orders_placed_idx ON commerce.orders (placed_at DESC);
CREATE TABLE commerce.order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    variant_id uuid REFERENCES catalog.variants(id) ON DELETE RESTRICT,
    product_id uuid REFERENCES catalog.products(id) ON DELETE RESTRICT,
    sku_snapshot text, name_snapshot text NOT NULL,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit_price_minor bigint NOT NULL CHECK (unit_price_minor >= 0),
    discount_minor bigint NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
    tax_minor bigint NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
    line_total_minor bigint NOT NULL CHECK (line_total_minor >= 0),
    currency char(3) NOT NULL REFERENCES geo.currencies(code) ON DELETE RESTRICT,
    item_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX commerce_items_order_idx ON commerce.order_items (order_id);
CREATE INDEX commerce_items_product_idx ON commerce.order_items (product_id);
CREATE TABLE commerce.order_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    event_type text NOT NULL, from_status text, to_status text,
    source_type text NOT NULL, source_id text NOT NULL,
    operation_key text NOT NULL UNIQUE,
    actor_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX commerce_order_events_order_idx ON commerce.order_events (order_id, occurred_at DESC);
CREATE TABLE commerce.price_adjustments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL REFERENCES commerce.orders(id) ON DELETE RESTRICT,
    amount_minor bigint NOT NULL CHECK (amount_minor <> 0),
    reason text NOT NULL, operation_key text NOT NULL UNIQUE,
    approved_by uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE marketing.coupon_redemptions (
    coupon_id uuid NOT NULL REFERENCES marketing.coupons(id) ON DELETE RESTRICT,
    order_group_id uuid NOT NULL REFERENCES commerce.order_groups(id) ON DELETE RESTRICT,
    customer_id uuid REFERENCES identity.users(id) ON DELETE RESTRICT,
    discount_minor bigint NOT NULL CHECK (discount_minor >= 0),
    redeemed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (coupon_id, order_group_id)
);
CREATE INDEX marketing_coupon_redemptions_customer_idx ON marketing.coupon_redemptions (customer_id, redeemed_at DESC);
