-- 10: Riders — delivery_boys → riders, delivery_histories, collections, payments.
-- Depends on: 02_identity.sql, 05_commerce.sql.

BEGIN;

CREATE SCHEMA IF NOT EXISTS riders;

CREATE TABLE IF NOT EXISTS riders.profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL UNIQUE REFERENCES identity.users(id) ON DELETE CASCADE,
    vehicle_type text, license_number text,
    status text NOT NULL DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS riders.deliveries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    rider_id uuid REFERENCES riders.profiles(id) ON DELETE SET NULL,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    status text NOT NULL DEFAULT 'assigned',
    picked_at timestamptz, delivered_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS riders_deliveries_rider_idx ON riders.deliveries (rider_id, created_at DESC);

CREATE TABLE IF NOT EXISTS riders.collections (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    rider_id uuid REFERENCES riders.profiles(id) ON DELETE SET NULL,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0,
    currency char(3) NOT NULL DEFAULT 'BDT',
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS riders.payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    rider_id uuid REFERENCES riders.profiles(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0,
    currency char(3) NOT NULL DEFAULT 'BDT',
    payment_type text, status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Rider profiles from delivery_boys
INSERT INTO riders.profiles (legacy_id, user_id, status, created_at)
SELECT db.id::bigint,
       iu.id,
       CASE WHEN db.status::int = 1 THEN 'active' ELSE 'inactive' END,
       db.created_at::timestamptz
FROM legacy.delivery_boys db
JOIN identity.users iu ON iu.legacy_id = db.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Delivery histories
INSERT INTO riders.deliveries (legacy_id, rider_id, order_id, status, created_at)
SELECT dh.id::bigint,
       rp.id,
       co.id,
       COALESCE(NULLIF(dh.delivery_status, ''), 'assigned'),
       dh.created_at::timestamptz
FROM legacy.delivery_histories dh
LEFT JOIN riders.profiles rp ON rp.legacy_id = dh.delivery_boy_id::bigint
LEFT JOIN commerce.orders co ON co.legacy_id = dh.order_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Delivery boy collections
DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    EXECUTE format($q$
    INSERT INTO riders.collections (legacy_id, rider_id, order_id, amount_minor, currency, created_at)
    SELECT dbc.id::bigint,
           rp.id,
           co.id,
           round(dbc.collection_amount::numeric * 100)::bigint,
           %L,
           dbc.created_at::timestamptz
    FROM legacy.delivery_boy_collections dbc
    LEFT JOIN riders.profiles rp ON rp.legacy_id = dbc.delivery_boy_id::bigint
    LEFT JOIN commerce.orders co ON co.legacy_id = dbc.order_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    EXECUTE format($q$
    INSERT INTO riders.payments (legacy_id, rider_id, amount_minor, currency, status, created_at)
    SELECT dbp.id::bigint,
           rp.id,
           round(dbp.amount::numeric * 100)::bigint,
           %L,
           CASE WHEN dbp.status::int = 1 THEN 'paid' ELSE 'pending' END,
           dbp.created_at::timestamptz
    FROM legacy.delivery_boy_payments dbp
    LEFT JOIN riders.profiles rp ON rp.legacy_id = dbp.delivery_boy_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'delivery_boys', legacy_id, 'riders.profiles', id FROM riders.profiles WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'delivery_histories', legacy_id, 'riders.deliveries', id FROM riders.deliveries WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
