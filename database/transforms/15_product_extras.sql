-- 15: Public product-page extras — warranties, size charts, frequently-bought.
-- Depends on: 04_catalog.sql, 02_identity.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS catalog.warranties (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    text text NOT NULL, logo text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catalog.size_charts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL,
    category_id uuid REFERENCES catalog.categories(id) ON DELETE SET NULL,
    owner_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    product_ids text, fit_type text, stretch_type text,
    photos text, description text,
    measurement_points text, size_options text,
    seller_access boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catalog.size_chart_details (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    size_chart_id uuid NOT NULL REFERENCES catalog.size_charts(id) ON DELETE CASCADE,
    measurement_point_id bigint, attribute_value_id uuid REFERENCES catalog.attribute_values(id) ON DELETE SET NULL,
    inch_value text, cen_value text
);

CREATE TABLE IF NOT EXISTS catalog.frequently_bought_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    related_product_id uuid REFERENCES catalog.products(id) ON DELETE CASCADE,
    category_id uuid REFERENCES catalog.categories(id) ON DELETE SET NULL,
    UNIQUE (product_id, related_product_id)
);

-- Warranties
INSERT INTO catalog.warranties (legacy_id, text, logo, created_at)
SELECT w.id::bigint, w.text, w.logo, COALESCE(w.created_at::timestamptz, now())
FROM legacy.warranties w
ON CONFLICT (legacy_id) DO NOTHING;

-- Size charts
INSERT INTO catalog.size_charts (legacy_id, name, category_id, owner_id, product_ids,
    fit_type, stretch_type, photos, description, measurement_points, size_options,
    seller_access, created_at)
SELECT sc.id::bigint, sc.name, cc.id, iu.id, sc.product_ids,
       sc.fit_type, sc.stretch_type, sc.photos, sc.description,
       sc.measurement_points, sc.size_options,
       COALESCE(NULLIF(sc.seller_access, '')::int, 0) = 1,
       COALESCE(sc.created_at::timestamptz, now())
FROM legacy.size_charts sc
LEFT JOIN catalog.categories cc ON cc.legacy_id = sc.category_id::bigint
LEFT JOIN identity.users iu ON iu.legacy_id = sc.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Size chart details
INSERT INTO catalog.size_chart_details (legacy_id, size_chart_id, measurement_point_id,
    attribute_value_id, inch_value, cen_value)
SELECT scd.id::bigint, csc.id,
       NULLIF(scd.measurement_point_id, '')::bigint,
       cav.id,
       scd.inch_value, scd.cen_value
FROM legacy.size_chart_details scd
JOIN catalog.size_charts csc ON csc.legacy_id = scd.size_chart_id::bigint
LEFT JOIN catalog.attribute_values cav ON cav.legacy_id = scd.attribute_value_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Frequently bought products
INSERT INTO catalog.frequently_bought_products (product_id, related_product_id, category_id)
SELECT cp.id, rp.id, cc.id
FROM legacy.frequently_bought_products fbp
JOIN catalog.products cp ON cp.legacy_id = fbp.product_id::bigint
LEFT JOIN catalog.products rp ON rp.legacy_id = fbp.frequently_bought_product_id::bigint
LEFT JOIN catalog.categories cc ON cc.legacy_id = fbp.category_id::bigint
ON CONFLICT (product_id, related_product_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'warranties', legacy_id, 'catalog.warranties', id FROM catalog.warranties WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'size_charts', legacy_id, 'catalog.size_charts', id FROM catalog.size_charts WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
