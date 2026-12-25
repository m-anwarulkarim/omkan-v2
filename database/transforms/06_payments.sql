-- 06: Payments, loyalty (wallets, club points), refunds.
-- Depends on: 05_commerce.sql, 02_identity.sql.

BEGIN;

DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Payment methods
    EXECUTE format($q$
    INSERT INTO payments.methods (legacy_id, code, provider, display_name, is_enabled)
    SELECT pm.id::bigint,
           LOWER(REPLACE(pm.name, ' ', '_')),
           LOWER(REPLACE(pm.name, ' ', '_')),
           pm.name,
           pm.active::int = 1
    FROM legacy.payment_methods pm
    ON CONFLICT (legacy_id) DO NOTHING
    $q$);

    -- Wallet entries from legacy.wallets
    EXECUTE format($q$
    INSERT INTO loyalty.wallet_entries (legacy_id, user_id, currency, delta_minor,
        reason, source_domain, source_id, operation_key, occurred_at)
    SELECT w.id::bigint,
           iu.id,
           %L,
           round(w.amount::numeric * 100)::bigint,
           CASE
               WHEN w.payment_method IS NOT NULL THEN 'deposit_' || COALESCE(w.payment_method, 'manual')
               ELSE 'legacy_import'
           END,
           'legacy', 'wallet-' || w.id,
           'legacy-wallet-' || w.id,
           w.created_at::timestamptz
    FROM legacy.wallets w
    JOIN identity.users iu ON iu.legacy_id = w.user_id::bigint
    WHERE w.approval::int = 1
      AND round(w.amount::numeric * 100)::bigint <> 0
    ON CONFLICT (operation_key) DO NOTHING
    $q$, default_currency);

    -- Club points → loyalty.point_entries
    EXECUTE format($q$
    INSERT INTO loyalty.point_entries (legacy_id, user_id, delta_points,
        reason, source_domain, source_id, operation_key, occurred_at)
    SELECT cp.id::bigint,
           iu.id,
           round(cp.points::numeric)::bigint,
           'order_points',
           'legacy', 'club-point-' || cp.id,
           'legacy-clubpoint-' || cp.id,
           cp.created_at::timestamptz
    FROM legacy.club_points cp
    JOIN identity.users iu ON iu.legacy_id = cp.user_id::bigint
    WHERE round(cp.points::numeric)::bigint <> 0
    ON CONFLICT (operation_key) DO NOTHING
    $q$);

    -- Refund reasons
    EXECUTE $q$
    INSERT INTO refunds.reasons (legacy_id, code, label, is_active)
    SELECT rr.id::bigint,
           'reason-' || rr.id,
           rr.reason,
           rr.status::int = 1
    FROM legacy.refund_reasons rr
    ON CONFLICT (legacy_id) DO NOTHING
    $q$;

    -- Refund requests
    EXECUTE format($q$
    INSERT INTO refunds.requests (legacy_id, order_item_id, requester_id,
        reason_id, quantity, requested_minor, currency, status,
        notes, requested_at, decided_at)
    SELECT rr.id::bigint,
           ci.id,
           iu.id,
           NULL,  -- legacy refund_requests stores reason as free text, no reason_id FK
           1,
           COALESCE(round(rr.refund_amount::numeric * 100)::bigint, 0),
           %L,
           CASE
               WHEN rr.refund_status::int = 1 THEN 'approved'
               WHEN rr.refund_status::int = 2 THEN 'rejected'
               ELSE 'requested'
           END,
           rr.reason,
           rr.created_at::timestamptz,
           CASE
               WHEN rr.refund_status::int IN (1,2) THEN COALESCE(rr.refund_approval_datatime::timestamptz, rr.updated_at::timestamptz)
               ELSE NULL
           END
    FROM legacy.refund_requests rr
    JOIN commerce.order_items ci ON ci.legacy_id = rr.order_detail_id::bigint
    JOIN identity.users iu ON iu.legacy_id = rr.user_id::bigint
    WHERE NOT EXISTS (SELECT 1 FROM refunds.requests rq WHERE rq.legacy_id = rr.id::bigint)
    $q$, default_currency);
END $$;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'payment_methods', legacy_id, 'payments.methods', id FROM payments.methods WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'wallets', legacy_id, 'loyalty.wallet_entries', id FROM loyalty.wallet_entries WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'club_points', legacy_id, 'loyalty.point_entries', id FROM loyalty.point_entries WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'refund_reasons', legacy_id, 'refunds.reasons', id FROM refunds.reasons WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'refund_requests', legacy_id, 'refunds.requests', id FROM refunds.requests WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
