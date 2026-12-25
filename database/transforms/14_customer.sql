-- 14: Customer data — active carts, saved coupons, last-viewed history,
-- in-app notifications, customer classified listings.
-- Depends on: 02_identity.sql, 04_catalog.sql, 05_commerce.sql, 07_marketing.sql.

BEGIN;

-- Saved customer coupons (collected/clipped coupons)
CREATE TABLE IF NOT EXISTS marketing.user_coupons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    coupon_id uuid REFERENCES marketing.coupons(id) ON DELETE CASCADE,
    coupon_code text NOT NULL,
    expires_at timestamptz,
    UNIQUE (user_id, coupon_code)
);

-- Last viewed products (browse history)
CREATE TABLE IF NOT EXISTS misc.last_viewed_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    viewed_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, product_id)
);

-- In-app notifications (Laravel notifications; id is a uuid string)
CREATE TABLE IF NOT EXISTS misc.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_uuid text UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    type text NOT NULL, data jsonb NOT NULL DEFAULT '{}'::jsonb,
    read_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS misc_notifications_user_idx ON misc.notifications (user_id, created_at DESC);

-- Customer classified listings (customer-to-customer marketplace)
CREATE TABLE IF NOT EXISTS misc.customer_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    category_id uuid REFERENCES catalog.categories(id) ON DELETE SET NULL,
    brand_id uuid REFERENCES catalog.brands(id) ON DELETE SET NULL,
    name text, slug text, description text,
    photos text, thumbnail_img text, condition text, location text,
    unit text, tags text, unit_price_minor bigint,
    is_published boolean NOT NULL DEFAULT false,
    is_approved boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Active carts: one cart per customer (legacy carts is one row per line item).
    EXECUTE format($q$
    INSERT INTO commerce.carts (customer_id, currency, updated_at)
    SELECT DISTINCT iu.id, %L, now()
    FROM legacy.carts c
    JOIN identity.users iu ON iu.legacy_id = c.user_id::bigint
    WHERE c.user_id IS NOT NULL AND c.user_id <> ''
      AND c.product_id IS NOT NULL AND c.product_id <> ''
    ON CONFLICT (customer_id) WHERE customer_id IS NOT NULL DO NOTHING
    $q$, default_currency);

    -- Guest carts keyed by a hash of the legacy temporary user id.
    EXECUTE format($q$
    INSERT INTO commerce.carts (guest_token_hash, currency, updated_at)
    SELECT DISTINCT encode(sha256(c.temp_user_id::bytea), 'hex'), %L, now()
    FROM legacy.carts c
    WHERE (c.user_id IS NULL OR c.user_id = '')
      AND c.temp_user_id IS NOT NULL AND c.temp_user_id <> ''
      AND c.product_id IS NOT NULL AND c.product_id <> ''
    ON CONFLICT (guest_token_hash) WHERE guest_token_hash IS NOT NULL DO NOTHING
    $q$, default_currency);

    -- Customer products
    EXECUTE format($q$
    INSERT INTO misc.customer_products (legacy_id, user_id, category_id, brand_id,
        name, slug, description, photos, thumbnail_img, condition, location,
        unit, tags, unit_price_minor, is_published, is_approved, created_at, updated_at)
    SELECT cp.id::bigint,
           iu.id,
           cc.id,
           cb.id,
           cp.name,
           COALESCE(NULLIF(cp.slug, ''), 'customer-product-' || cp.id),
           cp.description,
           cp.photos, cp.thumbnail_img, cp.conditon, cp.location,
           cp.unit, cp.tags,
           CASE WHEN cp.unit_price ~ '^[0-9.]+$' THEN round(cp.unit_price::numeric * 100)::bigint ELSE NULL END,
           COALESCE(NULLIF(cp.published, '')::int, 0) = 1,
           COALESCE(NULLIF(cp.status, '')::int, 0) = 1,
           COALESCE(cp.created_at::timestamptz, now()),
           COALESCE(cp.updated_at::timestamptz, now())
    FROM legacy.customer_products cp
    LEFT JOIN identity.users iu ON iu.legacy_id = cp.user_id::bigint
    LEFT JOIN catalog.categories cc ON cc.legacy_id = cp.category_id::bigint
    LEFT JOIN catalog.brands cb ON cb.legacy_id = cp.brand_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- Cart items: match each legacy cart line to its cart and variant.
INSERT INTO commerce.cart_items (cart_id, variant_id, quantity, added_at)
SELECT cart.id,
       cv.id,
       GREATEST(COALESCE(NULLIF(c.quantity, '')::int, 1), 1),
       COALESCE(c.created_at::timestamptz, now())
FROM legacy.carts c
JOIN catalog.products cp ON cp.legacy_id = c.product_id::bigint
JOIN LATERAL (
    SELECT v.id FROM catalog.variants v
    WHERE v.product_id = cp.id
    ORDER BY (v.option_values->>'variant' IS NOT DISTINCT FROM c.variation) DESC,
             (v.legacy_id IS NULL) ASC, v.created_at ASC
    LIMIT 1
) cv ON true
JOIN commerce.carts cart ON cart.id = COALESCE(
    (SELECT ca.id FROM commerce.carts ca
     JOIN identity.users iu ON iu.id = ca.customer_id
     WHERE iu.legacy_id = c.user_id::bigint),
    (SELECT ca.id FROM commerce.carts ca
     WHERE ca.guest_token_hash = encode(sha256(c.temp_user_id::bytea), 'hex'))
)
WHERE c.product_id IS NOT NULL AND c.product_id <> ''
ON CONFLICT (cart_id, variant_id) DO NOTHING;

-- Saved coupons
INSERT INTO marketing.user_coupons (user_id, coupon_id, coupon_code, expires_at)
SELECT iu.id,
       mc.id,
       uc.coupon_code,
       CASE WHEN uc.expiry_date IS NOT NULL AND uc.expiry_date NOT IN ('', '0')
            THEN to_timestamp(uc.expiry_date::bigint) ELSE NULL END
FROM legacy.user_coupons uc
JOIN identity.users iu ON iu.legacy_id = uc.user_id::bigint
LEFT JOIN marketing.coupons mc ON mc.legacy_id = uc.coupon_id::bigint
ON CONFLICT (user_id, coupon_code) DO NOTHING;

-- Last viewed products
INSERT INTO misc.last_viewed_products (legacy_id, user_id, product_id, viewed_at)
SELECT lvp.id::bigint,
       iu.id,
       cp.id,
       COALESCE(lvp.created_at::timestamptz, now())
FROM legacy.last_viewed_products lvp
JOIN identity.users iu ON iu.legacy_id = lvp.user_id::bigint
LEFT JOIN catalog.products cp ON cp.legacy_id = lvp.product_id::bigint
ON CONFLICT (user_id, product_id) DO NOTHING;

-- Notifications (only those addressed to a user)
INSERT INTO misc.notifications (legacy_uuid, user_id, type, data, read_at, created_at)
SELECT n.id,
       iu.id,
       n.type,
       COALESCE(n.data::jsonb, '{}'::jsonb),
       n.read_at::timestamptz,
       COALESCE(n.created_at::timestamptz, now())
FROM legacy.notifications n
JOIN identity.users iu ON iu.legacy_id = n.notifiable_id::bigint
WHERE n.notifiable_type LIKE '%User%'
ON CONFLICT (legacy_uuid) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'customer_products', legacy_id, 'misc.customer_products', id FROM misc.customer_products WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'last_viewed_products', legacy_id, 'misc.last_viewed_products', id FROM misc.last_viewed_products WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
