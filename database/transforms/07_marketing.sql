-- 07: Marketing — coupons and flash deals.
-- Depends on: 02_identity.sql, 04_catalog.sql.
-- Note: legacy coupon_usages has no order link, and marketing.coupon_redemptions
-- requires order_group_id NOT NULL, so per-use redemption history cannot be
-- reconstructed from the source and is intentionally not migrated.

BEGIN;

-- Flash deals (no canonical target table exists; create in marketing schema)
CREATE TABLE IF NOT EXISTS marketing.flash_deals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    title text, slug text,
    banner text, background_color text, text_color text,
    starts_at timestamptz, ends_at timestamptz,
    is_featured boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketing.flash_deal_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    flash_deal_id uuid NOT NULL REFERENCES marketing.flash_deals(id) ON DELETE CASCADE,
    product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    discount numeric(12,2), discount_type text,
    UNIQUE (flash_deal_id, product_id)
);

DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    -- Coupons. Legacy discount_type is 'percent' or an amount; the target enforces
    -- a strict fixed/percent shape, so each branch fills exactly one value column.
    EXECUTE format($q$
    INSERT INTO marketing.coupons (legacy_id, code, discount_type,
        value_minor, value_percent, currency, status, starts_at, ends_at, created_at)
    SELECT c.id::bigint,
           c.code,
           CASE WHEN c.discount_type = 'percent' THEN 'percent' ELSE 'fixed' END,
           CASE WHEN c.discount_type = 'percent' THEN NULL
                ELSE round(c.discount::numeric * 100)::bigint END,
           CASE WHEN c.discount_type = 'percent'
                THEN LEAST(GREATEST(c.discount::numeric, 0), 100) ELSE NULL END,
           CASE WHEN c.discount_type = 'percent' THEN NULL ELSE %L END,
           CASE WHEN COALESCE(NULLIF(c.status, '')::int, 1) = 1 THEN 'active' ELSE 'inactive' END,
           CASE WHEN c.start_date IS NOT NULL AND c.start_date NOT IN ('', '0')
                THEN to_timestamp(c.start_date::bigint) ELSE NULL END,
           CASE WHEN c.end_date IS NOT NULL AND c.end_date NOT IN ('', '0')
                THEN to_timestamp(c.end_date::bigint) ELSE NULL END,
           COALESCE(c.created_at::timestamptz, now())
    FROM legacy.coupons c
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);
END $$;

-- Flash deals
INSERT INTO marketing.flash_deals (legacy_id, title, slug, banner, background_color,
    text_color, starts_at, ends_at, is_featured, is_active, created_at)
SELECT fd.id::bigint,
       fd.title,
       fd.slug,
       fd.banner, fd.background_color, fd.text_color,
       CASE WHEN fd.start_date IS NOT NULL AND fd.start_date NOT IN ('', '0')
            THEN to_timestamp(fd.start_date::bigint) ELSE NULL END,
       CASE WHEN fd.end_date IS NOT NULL AND fd.end_date NOT IN ('', '0')
            THEN to_timestamp(fd.end_date::bigint) ELSE NULL END,
       COALESCE(NULLIF(fd.featured, '')::int, 0) = 1,
       COALESCE(NULLIF(fd.status, '')::int, 1) = 1,
       COALESCE(fd.created_at::timestamptz, now())
FROM legacy.flash_deals fd
ON CONFLICT (legacy_id) DO NOTHING;

-- Flash deal products
INSERT INTO marketing.flash_deal_products (legacy_id, flash_deal_id, product_id, discount, discount_type)
SELECT fdp.id::bigint,
       mfd.id,
       cp.id,
       NULLIF(fdp.discount, '')::numeric,
       fdp.discount_type
FROM legacy.flash_deal_products fdp
JOIN marketing.flash_deals mfd ON mfd.legacy_id = fdp.flash_deal_id::bigint
LEFT JOIN catalog.products cp ON cp.legacy_id = fdp.product_id::bigint
ON CONFLICT (flash_deal_id, product_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'coupons', legacy_id, 'marketing.coupons', id FROM marketing.coupons WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'flash_deals', legacy_id, 'marketing.flash_deals', id FROM marketing.flash_deals WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
