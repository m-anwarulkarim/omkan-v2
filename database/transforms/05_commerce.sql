-- 05: Commerce — order_groups, orders, order_items.
-- Depends on: 04_catalog.sql, 03_sellers.sql, 02_identity.sql, 01_geo.sql.

BEGIN;

-- Determine default currency
DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Order groups from combined_orders
    EXECUTE format($q$
    INSERT INTO commerce.order_groups (legacy_combined_id, customer_id, checkout_key,
        currency, grand_total_minor, created_at)
    SELECT co.id::bigint,
           iu.id,
           'legacy-combined-' || co.id,
           %L,
           round(co.grand_total::numeric * 100)::bigint,
           co.created_at::timestamptz
    FROM legacy.combined_orders co
    LEFT JOIN identity.users iu ON iu.legacy_id = co.user_id::bigint
    ON CONFLICT (legacy_combined_id) DO NOTHING
    $q$, default_currency);

    -- Orders without a combined_order get their own order_group
    EXECUTE format($q$
    INSERT INTO commerce.order_groups (customer_id, checkout_key, currency, grand_total_minor, created_at)
    SELECT iu.id,
           'legacy-order-' || o.id,
           %L,
           COALESCE(round(o.grand_total::numeric * 100)::bigint, 0),
           o.created_at::timestamptz
    FROM legacy.orders o
    LEFT JOIN identity.users iu ON iu.legacy_id = o.user_id::bigint
    WHERE (o.combined_order_id IS NULL OR o.combined_order_id = '0' OR o.combined_order_id = '')
      AND NOT EXISTS (SELECT 1 FROM commerce.order_groups og WHERE og.checkout_key = 'legacy-order-' || o.id)
    $q$, default_currency);

    -- Orders
    EXECUTE format($q$
    INSERT INTO commerce.orders (legacy_id, order_group_id, order_number, shop_id,
        order_channel, status, fulfillment_status,
        currency, subtotal_minor, discount_minor, shipping_minor, tax_minor, total_minor,
        shipping_address_snapshot, customer_note, placed_at, updated_at)
    SELECT o.id::bigint,
           COALESCE(
               (SELECT og.id FROM commerce.order_groups og WHERE og.legacy_combined_id = o.combined_order_id::bigint),
               (SELECT og.id FROM commerce.order_groups og WHERE og.checkout_key = 'legacy-order-' || o.id)
           ),
           COALESCE(NULLIF(o.code, ''), 'ORD-' || o.id),
           ss.id,
           CASE
               WHEN o.order_from = 'app' THEN 'app'
               WHEN o.order_from = 'pos' THEN 'pos'
               WHEN o.order_from = 'admin' THEN 'admin'
               ELSE 'web'
           END,
           CASE
               WHEN o.delivery_status = 'cancelled' THEN 'cancelled'
               WHEN o.payment_status = 'paid' AND o.delivery_status = 'delivered' THEN 'completed'
               WHEN o.payment_status = 'paid' THEN 'confirmed'
               ELSE 'pending'
           END,
           CASE
               WHEN o.delivery_status = 'delivered' THEN 'fulfilled'
               WHEN o.delivery_status = 'on_the_way' OR o.delivery_status = 'picked_up' THEN 'in_transit'
               ELSE 'unfulfilled'
           END,
           %L,
           COALESCE(round(o.grand_total::numeric * 100)::bigint, 0),
           COALESCE(round(o.coupon_discount::numeric * 100)::bigint, 0),
           0, 0,
           COALESCE(round(o.grand_total::numeric * 100)::bigint, 0),
           COALESCE(o.shipping_address::jsonb, '{}'::jsonb),
           o.order_note,
           COALESCE(o.created_at::timestamptz, now()),
           COALESCE(o.updated_at::timestamptz, now())
    FROM legacy.orders o
    LEFT JOIN identity.users iu ON iu.legacy_id = o.seller_id::bigint
    LEFT JOIN sellers.profiles sp ON sp.user_id = iu.id
    LEFT JOIN sellers.shops ss ON ss.seller_id = sp.id
    WHERE NOT EXISTS (SELECT 1 FROM commerce.orders co WHERE co.legacy_id = o.id::bigint)
    $q$, default_currency);

    -- Order items from order_details
    EXECUTE format($q$
    INSERT INTO commerce.order_items (legacy_id, order_id, variant_id, product_id,
        name_snapshot, quantity, unit_price_minor, discount_minor, tax_minor,
        line_total_minor, currency)
    SELECT od.id::bigint,
           co.id,
           cv.id,
           cp.id,
           COALESCE(lp.name, 'Product ' || od.product_id),
           GREATEST(COALESCE(od.quantity::int, 1), 1),
           COALESCE(round(od.price::numeric * 100)::bigint, 0),
           COALESCE(round(od.coupon_discount::numeric * 100)::bigint, 0),
           COALESCE(round(od.tax::numeric * 100)::bigint, 0),
           GREATEST(
               COALESCE(round(od.price::numeric * 100)::bigint, 0) * GREATEST(COALESCE(od.quantity::int, 1), 1)
               + COALESCE(round(od.tax::numeric * 100)::bigint, 0)
               + COALESCE(round(od.shipping_cost::numeric * 100)::bigint, 0)
               - COALESCE(round(od.coupon_discount::numeric * 100)::bigint, 0),
           0),
           %L
    FROM legacy.order_details od
    JOIN commerce.orders co ON co.legacy_id = od.order_id::bigint
    LEFT JOIN catalog.products cp ON cp.legacy_id = od.product_id::bigint
    LEFT JOIN LATERAL (
        -- Prefer the variant whose stored variation string matches the order line;
        -- otherwise fall back to the product's first variant.
        SELECT v.id
        FROM catalog.variants v
        WHERE v.product_id = cp.id
        ORDER BY (v.option_values->>'variant' IS NOT DISTINCT FROM od.variation) DESC,
                 (v.legacy_id IS NULL) ASC,
                 v.created_at ASC
        LIMIT 1
    ) cv ON true
    LEFT JOIN legacy.products lp ON lp.id = od.product_id
    WHERE NOT EXISTS (SELECT 1 FROM commerce.order_items ci WHERE ci.legacy_id = od.id::bigint)
    $q$, default_currency);
END $$;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'orders', legacy_id, 'commerce.orders', id FROM commerce.orders WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'order_details', legacy_id, 'commerce.order_items', id FROM commerce.order_items WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'combined_orders', legacy_combined_id, 'commerce.order_groups', id FROM commerce.order_groups WHERE legacy_combined_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
