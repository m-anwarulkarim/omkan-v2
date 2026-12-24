-- A quote may produce at most one checkout group, even if a client changes
-- its idempotency key between retries.
CREATE UNIQUE INDEX commerce_order_groups_quote_unique
    ON commerce.order_groups(checkout_quote_id) WHERE checkout_quote_id IS NOT NULL;

-- Stock is reserved when an order is accepted, then consumed or released by
-- the order owner. A reservation belongs to exactly one order item.
CREATE TABLE catalog.stock_reservations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id uuid NOT NULL UNIQUE REFERENCES commerce.order_items(id) ON DELETE RESTRICT,
    variant_id uuid NOT NULL REFERENCES catalog.variants(id) ON DELETE RESTRICT,
    quantity bigint NOT NULL CHECK (quantity > 0),
    status text NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved','consumed','released')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_reservations_variant_status_idx
    ON catalog.stock_reservations(variant_id,status,created_at DESC);

-- Configuration alone does not enable collecting cash; an authorized admin
-- must explicitly enable the method after checkout integration tests.
INSERT INTO payments.methods(code,provider,display_name,is_enabled)
VALUES('cod','cod','Cash on delivery',false)
ON CONFLICT(code) DO NOTHING;
