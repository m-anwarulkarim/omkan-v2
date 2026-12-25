-- 18: Seller-admin workspace — seller↔admin messaging, notices, promotions,
-- resource requests, per-seller category discounts, seller package payments.
-- Depends on: 02_identity.sql, 03_sellers.sql, 04_catalog.sql, 11_misc.sql.

BEGIN;

CREATE SCHEMA IF NOT EXISTS seller_admin;

CREATE TABLE IF NOT EXISTS seller_admin.conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    sender_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    receiver_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    conversation_id uuid NOT NULL REFERENCES seller_admin.conversations(id) ON DELETE CASCADE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    message text, seen boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.notices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    notice_type text, notice_datetime text, message text, bg_color text,
    save_as_preset boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.notice_sellers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    notice_id uuid NOT NULL REFERENCES seller_admin.notices(id) ON DELETE CASCADE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE CASCADE,
    seen boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.promotions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    todays_deal boolean NOT NULL DEFAULT false,
    featured_products boolean NOT NULL DEFAULT false,
    flash_sale_id bigint, message text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.promotion_sellers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    promotion_id uuid NOT NULL REFERENCES seller_admin.promotions(id) ON DELETE CASCADE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE CASCADE,
    seen boolean NOT NULL DEFAULT false, responded boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.promotion_participates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    promotion_id uuid NOT NULL REFERENCES seller_admin.promotions(id) ON DELETE CASCADE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE CASCADE,
    seen boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.promotion_participate_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    participate_id uuid NOT NULL REFERENCES seller_admin.promotion_participates(id) ON DELETE CASCADE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    todays_deal boolean NOT NULL DEFAULT false, featured boolean NOT NULL DEFAULT false,
    flash_sale boolean NOT NULL DEFAULT false, discount numeric(14,2),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE SET NULL,
    name text, category_name text, brand_name text, color_name text,
    attribute_name text, unit_name text, measurement_point_name text, warranty_name text,
    seen boolean NOT NULL DEFAULT false, message text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.category_discounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE CASCADE,
    category_id uuid REFERENCES catalog.categories(id) ON DELETE CASCADE,
    discount numeric(14,2) NOT NULL DEFAULT 0,
    starts_at timestamptz, ends_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seller_admin.package_payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    seller_package_id uuid REFERENCES misc.seller_packages(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0, currency char(3) NOT NULL DEFAULT 'BDT',
    payment_method text, is_approved boolean NOT NULL DEFAULT false,
    offline_payment boolean NOT NULL DEFAULT false, receipt text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Conversations & messages
INSERT INTO seller_admin.conversations (legacy_id, sender_id, receiver_id, created_at)
SELECT c.id::bigint, s.id, r.id, COALESCE(c.created_at::timestamptz, now())
FROM legacy.seller_admin_conversations c
LEFT JOIN identity.users s ON s.legacy_id = c.sender_id::bigint
LEFT JOIN identity.users r ON r.legacy_id = c.receiver_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO seller_admin.messages (legacy_id, conversation_id, user_id, message, seen, created_at)
SELECT m.id::bigint, sc.id, iu.id, m.message,
       COALESCE(NULLIF(m.seen, '')::int, 0) = 1, COALESCE(m.created_at::timestamptz, now())
FROM legacy.seller_admin_messages m
JOIN seller_admin.conversations sc ON sc.legacy_id = m.seller_admin_conversation_id::bigint
LEFT JOIN identity.users iu ON iu.legacy_id = m.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Notices
INSERT INTO seller_admin.notices (legacy_id, notice_type, notice_datetime, message, bg_color,
    save_as_preset, is_active, created_at)
SELECT n.id::bigint, n.notice_type, n.notice_datetime, n.message, n.bg_color,
       COALESCE(NULLIF(n.save_as_preset, '')::int, 0) = 1,
       COALESCE(NULLIF(n.status, '')::int, 1) = 1,
       COALESCE(n.created_at::timestamptz, now())
FROM legacy.seller_admin_notices n
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO seller_admin.notice_sellers (legacy_id, notice_id, seller_id, seen, created_at)
SELECT ns.id::bigint, sn.id, sp.id,
       COALESCE(NULLIF(ns.seen, '')::int, 0) = 1, COALESCE(ns.created_at::timestamptz, now())
FROM legacy.seller_admin_notice_sellers ns
JOIN seller_admin.notices sn ON sn.legacy_id = ns.seller_admin_notice_id::bigint
LEFT JOIN sellers.profiles sp ON sp.legacy_id = ns.seller_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Promotions
INSERT INTO seller_admin.promotions (legacy_id, todays_deal, featured_products, flash_sale_id, message, created_at)
SELECT p.id::bigint,
       COALESCE(NULLIF(p.todays_deal, '')::int, 0) = 1,
       COALESCE(NULLIF(p.featured_products, '')::int, 0) = 1,
       NULLIF(p.flash_sale_id, '')::bigint, p.message,
       COALESCE(p.created_at::timestamptz, now())
FROM legacy.seller_admin_promotions p
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO seller_admin.promotion_sellers (legacy_id, promotion_id, seller_id, seen, responded, created_at)
SELECT ps.id::bigint, sp.id, spr.id,
       COALESCE(NULLIF(ps.seen, '')::int, 0) = 1,
       COALESCE(NULLIF(ps.responded, '')::int, 0) = 1,
       COALESCE(ps.created_at::timestamptz, now())
FROM legacy.seller_admin_promotion_sellers ps
JOIN seller_admin.promotions sp ON sp.legacy_id = ps.seller_admin_promotion_id::bigint
LEFT JOIN sellers.profiles spr ON spr.legacy_id = ps.seller_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO seller_admin.promotion_participates (legacy_id, promotion_id, seller_id, seen, created_at)
SELECT pp.id::bigint, sp.id, spr.id,
       COALESCE(NULLIF(pp.seen, '')::int, 0) = 1,
       COALESCE(pp.created_at::timestamptz, now())
FROM legacy.seller_admin_promotion_participates pp
JOIN seller_admin.promotions sp ON sp.legacy_id = pp.seller_admin_promotion_id::bigint
LEFT JOIN sellers.profiles spr ON spr.legacy_id = pp.seller_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO seller_admin.promotion_participate_products (legacy_id, participate_id, product_id,
    todays_deal, featured, flash_sale, discount, created_at)
SELECT ppp.id::bigint, spp.id, cp.id,
       COALESCE(NULLIF(ppp.todays_deal, '')::int, 0) = 1,
       COALESCE(NULLIF(ppp.featured, '')::int, 0) = 1,
       COALESCE(NULLIF(ppp.flash_sale, '')::int, 0) = 1,
       NULLIF(ppp.discount, '')::numeric,
       COALESCE(ppp.created_at::timestamptz, now())
FROM legacy.seller_admin_promotion_participate_products ppp
JOIN seller_admin.promotion_participates spp ON spp.legacy_id = ppp.seller_admin_promotion_participate_id::bigint
LEFT JOIN catalog.products cp ON cp.legacy_id = ppp.product_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Requests
INSERT INTO seller_admin.requests (legacy_id, seller_id, name, category_name, brand_name,
    color_name, attribute_name, unit_name, measurement_point_name, warranty_name, seen, message, created_at)
SELECT r.id::bigint, sp.id, r.name, r.category_name, r.brand_name, r.color_name,
       r.attribute_name, r.unit_name, r.measurement_point_name, r.warranty_name,
       COALESCE(NULLIF(r.seen, '')::int, 0) = 1, r.message,
       COALESCE(r.created_at::timestamptz, now())
FROM legacy.seller_admin_requests r
LEFT JOIN sellers.profiles sp ON sp.legacy_id = r.seller_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Per-seller category discounts
INSERT INTO seller_admin.category_discounts (legacy_id, seller_id, category_id, discount, starts_at, ends_at, created_at)
SELECT sc.id::bigint, sp.id, cc.id,
       COALESCE(sc.discount::numeric, 0),
       CASE WHEN sc.discount_start_date IS NOT NULL AND sc.discount_start_date NOT IN ('', '0')
            THEN to_timestamp(sc.discount_start_date::bigint) ELSE NULL END,
       CASE WHEN sc.discount_end_date IS NOT NULL AND sc.discount_end_date NOT IN ('', '0')
            THEN to_timestamp(sc.discount_end_date::bigint) ELSE NULL END,
       COALESCE(sc.created_at::timestamptz, now())
FROM legacy.seller_categories sc
LEFT JOIN sellers.profiles sp ON sp.legacy_id = sc.seller_id::bigint
LEFT JOIN catalog.categories cc ON cc.legacy_id = sc.category_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Canonical shop ↔ category links derived from seller_categories
INSERT INTO sellers.shop_categories (shop_id, category_id)
SELECT DISTINCT ss.id, cc.id
FROM legacy.seller_categories sc
JOIN sellers.profiles sp ON sp.legacy_id = sc.seller_id::bigint
JOIN sellers.shops ss ON ss.seller_id = sp.id
JOIN catalog.categories cc ON cc.legacy_id = sc.category_id::bigint
ON CONFLICT (shop_id, category_id) DO NOTHING;

-- Seller package payments
DO $$
DECLARE default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    EXECUTE format($q$
    INSERT INTO seller_admin.package_payments (legacy_id, user_id, seller_package_id,
        amount_minor, currency, payment_method, is_approved, offline_payment, receipt, created_at)
    SELECT spp.id::bigint, iu.id, msp.id,
           round(spp.amount::numeric * 100)::bigint, %L,
           spp.payment_method,
           COALESCE(NULLIF(spp.approval, '')::int, 0) = 1,
           COALESCE(NULLIF(spp.offline_payment, '')::int, 0) = 1,
           spp.reciept,
           COALESCE(spp.created_at::timestamptz, now())
    FROM legacy.seller_package_payments spp
    LEFT JOIN identity.users iu ON iu.legacy_id = spp.user_id::bigint
    LEFT JOIN misc.seller_packages msp ON msp.legacy_id = spp.seller_package_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'seller_categories', legacy_id, 'seller_admin.category_discounts', id FROM seller_admin.category_discounts WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'seller_package_payments', legacy_id, 'seller_admin.package_payments', id FROM seller_admin.package_payments WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
