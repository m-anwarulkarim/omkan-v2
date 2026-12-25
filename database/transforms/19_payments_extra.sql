-- 19: Payment & finance records — gateway transactions, seller payouts,
-- payout/payment information, manual & offline methods, customer packages,
-- customer package payments, club-point line details.
-- Depends on: 02_identity.sql, 06_payments.sql, 14_customer.sql.
-- Country-specific gateway logs (payku_*, proxypay_*) have no consumer in this
-- deployment and remain preserved as-is in the legacy.* staging schema.

BEGIN;

CREATE TABLE IF NOT EXISTS payments.transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    gateway text, payment_type text, status text,
    additional_content text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments.seller_payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    seller_id uuid REFERENCES sellers.profiles(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0, currency char(3) NOT NULL DEFAULT 'BDT',
    payment_method text, txn_code text, payment_details text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments.payment_informations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE CASCADE,
    payment_type text, payment_name text, payment_instruction text,
    bank_name text, account_name text, account_number text, routing_number text,
    is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments.manual_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    type text, heading text, description text, bank_info text, photo text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments.offline_payout_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    type text, name text, image text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS misc.customer_packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text, amount_minor bigint, product_upload integer, logo text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments.customer_package_payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    user_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    customer_package_id uuid REFERENCES misc.customer_packages(id) ON DELETE SET NULL,
    amount_minor bigint NOT NULL DEFAULT 0, currency char(3) NOT NULL DEFAULT 'BDT',
    payment_method text, is_approved boolean NOT NULL DEFAULT false,
    offline_payment boolean NOT NULL DEFAULT false, receipt text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS loyalty.club_point_details (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    point_entry_id uuid REFERENCES loyalty.point_entries(id) ON DELETE CASCADE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE SET NULL,
    product_qty integer, points numeric(14,2), converted_amount numeric(14,2),
    refunded boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Gateway transactions
    EXECUTE $q$
    INSERT INTO payments.transactions (legacy_id, user_id, gateway, payment_type, status,
        additional_content, created_at)
    SELECT t.id::bigint, iu.id, t.gateway, t.payment_type,
           CASE WHEN COALESCE(NULLIF(t.status, '')::int, 0) = 1 THEN 'success' ELSE 'pending' END,
           t.additional_content, COALESCE(t.created_at::timestamptz, now())
    FROM legacy.transactions t
    LEFT JOIN identity.users iu ON iu.legacy_id = t.user_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Seller payouts
    EXECUTE format($q$
    INSERT INTO payments.seller_payments (legacy_id, seller_id, amount_minor, currency,
        payment_method, txn_code, payment_details, created_at)
    SELECT p.id::bigint, sp.id, round(p.amount::numeric * 100)::bigint, %L,
           p.payment_method, p.txn_code, p.payment_details, COALESCE(p.created_at::timestamptz, now())
    FROM legacy.payments p
    LEFT JOIN sellers.profiles sp ON sp.legacy_id = p.seller_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Customer packages
    EXECUTE $q$
    INSERT INTO misc.customer_packages (legacy_id, name, amount_minor, product_upload, logo, created_at)
    SELECT cp.id::bigint, cp.name,
           CASE WHEN cp.amount ~ '^[0-9.]+$' THEN round(cp.amount::numeric * 100)::bigint ELSE NULL END,
           NULLIF(cp.product_upload, '')::int, cp.logo, COALESCE(cp.created_at::timestamptz, now())
    FROM legacy.customer_packages cp
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Customer package payments
    EXECUTE format($q$
    INSERT INTO payments.customer_package_payments (legacy_id, user_id, customer_package_id,
        amount_minor, currency, payment_method, is_approved, offline_payment, receipt, created_at)
    SELECT cpp.id::bigint, iu.id, mcp.id,
           round(cpp.amount::numeric * 100)::bigint, %L, cpp.payment_method,
           COALESCE(NULLIF(cpp.approval, '')::int, 0) = 1,
           COALESCE(NULLIF(cpp.offline_payment, '')::int, 0) = 1,
           cpp.reciept, COALESCE(cpp.created_at::timestamptz, now())
    FROM legacy.customer_package_payments cpp
    LEFT JOIN identity.users iu ON iu.legacy_id = cpp.user_id::bigint
    LEFT JOIN misc.customer_packages mcp ON mcp.legacy_id = cpp.customer_package_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- Payment information (payout/bank details)
INSERT INTO payments.payment_informations (legacy_id, user_id, payment_type, payment_name,
    payment_instruction, bank_name, account_name, account_number, routing_number, is_default, created_at)
SELECT pi.id::bigint, iu.id, pi.payment_type, pi.payment_name, pi.payment_instruction,
       pi.bank_name, pi.account_name, pi.account_number, pi.routing_number,
       COALESCE(pi.set_default, '0') = '1', COALESCE(pi.created_at::timestamptz, now())
FROM legacy.payment_informations pi
LEFT JOIN identity.users iu ON iu.legacy_id = pi.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Manual payment methods
INSERT INTO payments.manual_methods (legacy_id, type, heading, description, bank_info, photo, created_at)
SELECT m.id::bigint, m.type, m.heading, m.description, m.bank_info, m.photo, COALESCE(m.created_at::timestamptz, now())
FROM legacy.manual_payment_methods m
ON CONFLICT (legacy_id) DO NOTHING;

-- Offline payout methods
INSERT INTO payments.offline_payout_methods (legacy_id, type, name, image, created_at)
SELECT o.id::bigint, o.type, o.name, o.image, COALESCE(o.created_at::timestamptz, now())
FROM legacy.offline_payout_methods o
ON CONFLICT (legacy_id) DO NOTHING;

-- Club point line details
INSERT INTO loyalty.club_point_details (legacy_id, point_entry_id, product_id, product_qty,
    points, converted_amount, refunded, created_at)
SELECT cpd.id::bigint, pe.id, cp.id,
       NULLIF(cpd.product_qty, '')::int,
       NULLIF(cpd.point, '')::numeric,
       NULLIF(cpd.converted_amount, '')::numeric,
       COALESCE(NULLIF(cpd.refunded, '')::int, 0) = 1,
       COALESCE(cpd.created_at::timestamptz, now())
FROM legacy.club_point_details cpd
LEFT JOIN loyalty.point_entries pe ON pe.legacy_id = cpd.club_point_id::bigint
LEFT JOIN catalog.products cp ON cp.legacy_id = cpd.product_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'transactions', legacy_id, 'payments.transactions', id FROM payments.transactions WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'payments', legacy_id, 'payments.seller_payments', id FROM payments.seller_payments WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
