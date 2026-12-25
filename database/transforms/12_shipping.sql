-- 12: Shipping — carriers, carrier ranges, rates, pickup points, box sizes.
-- Depends on: 01_geo.sql (zones, currencies), 03_sellers.sql (shops optional).

BEGIN;

-- Carriers
INSERT INTO shipping.carriers (legacy_id, code, name, is_active, created_at)
SELECT c.id::bigint,
       lower(regexp_replace(c.name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || c.id,
       c.name,
       COALESCE(NULLIF(c.status, '')::int, 1) = 1,
       COALESCE(c.created_at::timestamptz, now())
FROM legacy.carriers c
ON CONFLICT (legacy_id) DO NOTHING;

-- Carrier ranges. billing_type 'weight' delimiters are kg → grams; otherwise kept as-is.
INSERT INTO shipping.carrier_ranges (legacy_id, carrier_id, min_grams, max_grams)
SELECT cr.id::bigint,
       sc.id,
       GREATEST(
           CASE WHEN cr.billing_type = 'weight'
                THEN round(cr.delimiter1::numeric * 1000)::int
                ELSE round(cr.delimiter1::numeric)::int END, 0),
       CASE
           WHEN cr.billing_type = 'weight' AND cr.delimiter2::numeric > cr.delimiter1::numeric
                THEN round(cr.delimiter2::numeric * 1000)::int
           WHEN cr.billing_type <> 'weight' AND cr.delimiter2::numeric > cr.delimiter1::numeric
                THEN round(cr.delimiter2::numeric)::int
           ELSE NULL
       END
FROM legacy.carrier_ranges cr
JOIN shipping.carriers sc ON sc.legacy_id = cr.carrier_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Rates (carrier_range_prices → per zone price)
DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    EXECUTE format($q$
    INSERT INTO shipping.rates (legacy_id, carrier_id, range_id, zone_id, currency, amount_minor)
    SELECT crp.id::bigint,
           sc.id,
           scr.id,
           gz.id,
           %L,
           GREATEST(round(crp.price::numeric * 100)::bigint, 0)
    FROM legacy.carrier_range_prices crp
    JOIN shipping.carriers sc ON sc.legacy_id = crp.carrier_id::bigint
    LEFT JOIN shipping.carrier_ranges scr ON scr.legacy_id = crp.carrier_range_id::bigint
    LEFT JOIN geo.zones gz ON gz.legacy_id = crp.zone_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- Pickup points
INSERT INTO shipping.pickup_points (legacy_id, shop_id, name, contact_phone, address_text, is_active)
SELECT pp.id::bigint,
       NULL,
       pp.name,
       pp.phone,
       pp.address,
       COALESCE(NULLIF(pp.pick_up_status, '')::int, 1) = 1
FROM legacy.pickup_points pp
ON CONFLICT (legacy_id) DO NOTHING;

-- Box sizes (legacy dimensions are cm → mm; guard against zero to satisfy > 0 checks)
INSERT INTO shipping.box_sizes (legacy_id, name, length_mm, width_mm, height_mm)
SELECT bs.id::bigint,
       COALESCE(NULLIF(bs.courier_type, ''), 'Box ' || bs.id),
       GREATEST(round(bs.length::numeric * 10)::int, 1),
       GREATEST(round(bs.breadth::numeric * 10)::int, 1),
       GREATEST(round(bs.height::numeric * 10)::int, 1)
FROM legacy.shipping_box_sizes bs
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'carriers', legacy_id, 'shipping.carriers', id FROM shipping.carriers WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'pickup_points', legacy_id, 'shipping.pickup_points', id FROM shipping.pickup_points WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
