-- 11: Misc — uploads, wishlists, subscribers, notifications, affiliate tables,
-- follow_sellers, searches, seller packages, seller_withdraw_requests, commission_histories.
-- Depends on: 02_identity.sql, 03_sellers.sql, 04_catalog.sql, 05_commerce.sql.

BEGIN;

CREATE SCHEMA IF NOT EXISTS misc;

-- Uploads / media registry
CREATE TABLE IF NOT EXISTS misc.uploads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    file_original_name text, file_name text, file_size bigint,
    extension text, type text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- NOTE: wishlists are migrated in 04_catalog.sql into the canonical
-- catalog.wishlists table, not here.

-- Subscribers (newsletter)
CREATE TABLE IF NOT EXISTS misc.subscribers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    email text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Follow sellers
CREATE TABLE IF NOT EXISTS misc.follow_sellers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    shop_id uuid NOT NULL REFERENCES sellers.shops(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, shop_id)
);

-- NOTE: affiliate_users, affiliate_logs, and other affiliate tables are
-- migrated in 20_affiliate.sql with correct legacy column mappings.

-- Seller packages
CREATE TABLE IF NOT EXISTS misc.seller_packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL, amount_minor bigint NOT NULL DEFAULT 0,
    product_upload_limit integer, duration integer,
    logo text, is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Commission histories
CREATE TABLE IF NOT EXISTS misc.commission_histories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    order_detail_id uuid REFERENCES commerce.order_items(id) ON DELETE SET NULL,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE SET NULL,
    admin_commission_minor bigint NOT NULL DEFAULT 0,
    seller_earning_minor bigint NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Seller withdraw requests
CREATE TABLE IF NOT EXISTS misc.seller_withdraw_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0,
    currency char(3) NOT NULL DEFAULT 'BDT',
    status text NOT NULL DEFAULT 'pending',
    message text,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Uploads
    EXECUTE $q$
    INSERT INTO misc.uploads (legacy_id, user_id, file_original_name, file_name,
        file_size, extension, type, created_at)
    SELECT u.id::bigint,
           iu.id,
           u.file_original_name, u.file_name,
           NULLIF(u.file_size, '')::bigint,
           u.extension, u.type,
           u.created_at::timestamptz
    FROM legacy.uploads u
    LEFT JOIN identity.users iu ON iu.legacy_id = u.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Subscribers
    EXECUTE $q$
    INSERT INTO misc.subscribers (legacy_id, email, created_at)
    SELECT s.id::bigint, s.email, s.created_at::timestamptz
    FROM legacy.subscribers s
    WHERE s.email IS NOT NULL AND s.email <> ''
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Follow sellers
    EXECUTE $q$
    INSERT INTO misc.follow_sellers (user_id, shop_id, created_at)
    SELECT iu.id, ss.id, fs.created_at::timestamptz
    FROM legacy.follow_sellers fs
    JOIN identity.users iu ON iu.legacy_id = fs.user_id::bigint
    JOIN sellers.shops ss ON ss.legacy_id = fs.shop_id::bigint
    ON CONFLICT (user_id, shop_id) DO NOTHING
    $q$;

    -- Seller packages
    EXECUTE format($q$
    INSERT INTO misc.seller_packages (legacy_id, name, amount_minor, product_upload_limit,
        duration, logo, is_active, created_at)
    SELECT sp.id::bigint,
           COALESCE(spt.name, 'Package ' || sp.id),
           round(sp.amount::numeric * 100)::bigint,
           NULLIF(sp.product_upload_limit, '')::int,
           NULLIF(sp.duration, '')::int,
           sp.logo,
           sp.is_active::int = 1,
           sp.created_at::timestamptz
    FROM legacy.seller_packages sp
    LEFT JOIN legacy.seller_package_translations spt ON spt.seller_package_id = sp.id AND spt.lang = 'en'
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Commission histories
    EXECUTE $q$
    INSERT INTO misc.commission_histories (legacy_id, order_id, order_detail_id,
        seller_id, admin_commission_minor, seller_earning_minor, created_at)
    SELECT ch.id::bigint,
           co.id,
           ci.id,
           sp.id,
           COALESCE(round(ch.admin_commission::numeric * 100)::bigint, 0),
           COALESCE(round(ch.seller_earning::numeric * 100)::bigint, 0),
           ch.created_at::timestamptz
    FROM legacy.commission_histories ch
    LEFT JOIN commerce.orders co ON co.legacy_id = ch.order_id::bigint
    LEFT JOIN commerce.order_items ci ON ci.legacy_id = ch.order_detail_id::bigint
    LEFT JOIN sellers.profiles sp ON sp.legacy_id = ch.seller_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Seller withdraw requests
    EXECUTE format($q$
    INSERT INTO misc.seller_withdraw_requests (legacy_id, seller_id, amount_minor,
        currency, status, message, created_at)
    SELECT swr.id::bigint,
           sp.id,
           round(swr.amount::numeric * 100)::bigint,
           %L,
           CASE
               WHEN swr.status::int = 1 THEN 'approved'
               WHEN swr.status::int = 2 THEN 'rejected'
               ELSE 'pending'
           END,
           swr.message,
           swr.created_at::timestamptz
    FROM legacy.seller_withdraw_requests swr
    LEFT JOIN identity.users iu ON iu.legacy_id = swr.user_id::bigint
    LEFT JOIN sellers.profiles sp ON sp.user_id = iu.id
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'uploads', legacy_id, 'misc.uploads', id FROM misc.uploads WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'seller_packages', legacy_id, 'misc.seller_packages', id FROM misc.seller_packages WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
