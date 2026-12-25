-- 20: Affiliate program — affiliate users, referral logs, configs, options,
-- payments, stats, withdraw requests.
-- Depends on: 02_identity.sql, 05_commerce.sql, 11_misc.sql (misc schema).

BEGIN;

CREATE SCHEMA IF NOT EXISTS misc;

CREATE TABLE IF NOT EXISTS misc.affiliate_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
    paypal_email text, bank_information text, informations text,
    balance_minor bigint NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    referred_by_user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    buyer_user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    order_id uuid REFERENCES commerce.orders(id) ON DELETE SET NULL,
    order_item_id uuid REFERENCES commerce.order_items(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0,
    affiliate_type text, status boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_configs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    type text, value text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_options (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    type text, details text, percentage numeric(12,4) NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    affiliate_user_id uuid REFERENCES misc.affiliate_users(id) ON DELETE CASCADE,
    amount_minor bigint NOT NULL DEFAULT 0, currency char(3) NOT NULL DEFAULT 'BDT',
    payment_method text, payment_details text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_stats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    affiliate_user_id uuid REFERENCES misc.affiliate_users(id) ON DELETE CASCADE,
    no_of_click integer NOT NULL DEFAULT 0, no_of_order_item integer NOT NULL DEFAULT 0,
    no_of_delivered integer NOT NULL DEFAULT 0, no_of_cancel integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.affiliate_withdraw_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    amount_minor bigint NOT NULL DEFAULT 0, currency char(3) NOT NULL DEFAULT 'BDT',
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Affiliate users
    EXECUTE $q$
    INSERT INTO misc.affiliate_users (legacy_id, user_id, paypal_email, bank_information,
        informations, balance_minor, is_active, created_at)
    SELECT au.id::bigint, iu.id, au.paypal_email, au.bank_information, au.informations,
           round(COALESCE(NULLIF(au.balance, ''), '0')::numeric * 100)::bigint,
           COALESCE(NULLIF(au.status, '')::int, 1) = 1,
           COALESCE(au.created_at::timestamptz, now())
    FROM legacy.affiliate_users au
    JOIN identity.users iu ON iu.legacy_id = au.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Referral logs
    EXECUTE format($q$
    INSERT INTO misc.affiliate_logs (legacy_id, referred_by_user_id, buyer_user_id,
        order_id, order_item_id, amount_minor, affiliate_type, status, created_at)
    SELECT al.id::bigint, rb.id, bu.id, co.id, ci.id,
           round(al.amount::numeric * 100)::bigint,
           al.affiliate_type,
           COALESCE(NULLIF(al.status, '')::int, 0) = 1,
           COALESCE(al.created_at::timestamptz, now())
    FROM legacy.affiliate_logs al
    LEFT JOIN identity.users rb ON rb.legacy_id = al.referred_by_user::bigint
    LEFT JOIN identity.users bu ON bu.legacy_id = al.user_id::bigint
    LEFT JOIN commerce.orders co ON co.legacy_id = al.order_id::bigint
    LEFT JOIN commerce.order_items ci ON ci.legacy_id = al.order_detail_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$);

    -- Payments
    EXECUTE format($q$
    INSERT INTO misc.affiliate_payments (legacy_id, affiliate_user_id, amount_minor,
        currency, payment_method, payment_details, created_at)
    SELECT ap.id::bigint, mau.id, round(ap.amount::numeric * 100)::bigint, %L,
           ap.payment_method, ap.payment_details, COALESCE(ap.created_at::timestamptz, now())
    FROM legacy.affiliate_payments ap
    LEFT JOIN misc.affiliate_users mau ON mau.legacy_id = ap.affiliate_user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Withdraw requests
    EXECUTE format($q$
    INSERT INTO misc.affiliate_withdraw_requests (legacy_id, user_id, amount_minor, currency, status, created_at)
    SELECT awr.id::bigint, iu.id, round(awr.amount::numeric * 100)::bigint, %L,
           CASE WHEN COALESCE(NULLIF(awr.status, '')::int, 0) = 1 THEN 'approved' ELSE 'pending' END,
           COALESCE(awr.created_at::timestamptz, now())
    FROM legacy.affiliate_withdraw_requests awr
    LEFT JOIN identity.users iu ON iu.legacy_id = awr.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- Configs
INSERT INTO misc.affiliate_configs (legacy_id, type, value, created_at)
SELECT ac.id::bigint, ac.type, ac.value, COALESCE(ac.created_at::timestamptz, now())
FROM legacy.affiliate_configs ac
ON CONFLICT (legacy_id) DO NOTHING;

-- Options
INSERT INTO misc.affiliate_options (legacy_id, type, details, percentage, is_active, created_at)
SELECT ao.id::bigint, ao.type, ao.details,
       COALESCE(NULLIF(ao.percentage, '')::numeric, 0),
       COALESCE(NULLIF(ao.status, '')::int, 1) = 1,
       COALESCE(ao.created_at::timestamptz, now())
FROM legacy.affiliate_options ao
ON CONFLICT (legacy_id) DO NOTHING;

-- Stats
INSERT INTO misc.affiliate_stats (legacy_id, affiliate_user_id, no_of_click,
    no_of_order_item, no_of_delivered, no_of_cancel, created_at)
SELECT ast.id::bigint, mau.id,
       COALESCE(NULLIF(ast.no_of_click, '')::int, 0),
       COALESCE(NULLIF(ast.no_of_order_item, '')::int, 0),
       COALESCE(NULLIF(ast.no_of_delivered, '')::int, 0),
       COALESCE(NULLIF(ast.no_of_cancel, '')::int, 0),
       COALESCE(ast.created_at::timestamptz, now())
FROM legacy.affiliate_stats ast
LEFT JOIN misc.affiliate_users mau ON mau.legacy_id = ast.affiliate_user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'affiliate_users', legacy_id, 'misc.affiliate_users', id FROM misc.affiliate_users WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'affiliate_logs', legacy_id, 'misc.affiliate_logs', id FROM misc.affiliate_logs WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
