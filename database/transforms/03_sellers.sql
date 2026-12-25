-- 03: Sellers — profiles, shops.
-- Depends on: 02_identity.sql (identity.users).

BEGIN;

-- Seller profiles
INSERT INTO sellers.profiles (legacy_id, user_id, verification_status, commission_rate,
    created_at, updated_at)
SELECT s.id::bigint,
       iu.id,
       CASE WHEN s.verification_status::int = 1 THEN 'approved' ELSE 'pending' END,
       NULL,
       s.created_at::timestamptz,
       s.updated_at::timestamptz
FROM legacy.sellers s
JOIN identity.users iu ON iu.legacy_id = s.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Shops
INSERT INTO sellers.shops (legacy_id, seller_id, name, slug, description, status,
    created_at, updated_at)
SELECT sh.id::bigint,
       sp.id,
       COALESCE(NULLIF(sh.name, ''), 'Shop ' || sh.id),
       COALESCE(NULLIF(sh.slug, ''), 'shop-' || sh.id),
       NULL,
       CASE WHEN sh.verification_status::int = 1 THEN 'active' ELSE 'pending' END,
       sh.created_at::timestamptz,
       sh.updated_at::timestamptz
FROM legacy.shops sh
JOIN identity.users iu ON iu.legacy_id = sh.user_id::bigint
JOIN sellers.profiles sp ON sp.user_id = iu.id
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'sellers', legacy_id, 'sellers.profiles', id FROM sellers.profiles WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'shops', legacy_id, 'sellers.shops', id FROM sellers.shops WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
