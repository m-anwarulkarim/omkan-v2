-- 04: Catalog — categories, brands, attributes, products, variants, inventory.
-- Depends on: 03_sellers.sql (sellers.shops), 01_geo.sql (geo.currencies).

BEGIN;

-- Categories (hierarchical via parent_id)
INSERT INTO catalog.categories (legacy_id, parent_id, slug, name, sort_order, status,
    created_at, updated_at)
SELECT c.id::bigint,
       NULL,
       COALESCE(NULLIF(c.slug, ''), 'cat-' || c.id),
       c.name,
       c.order_level::int,
       'active',
       c.created_at::timestamptz,
       COALESCE(c.updated_at::timestamptz, c.created_at::timestamptz)
FROM legacy.categories c
ON CONFLICT (legacy_id) DO NOTHING;

-- Wire parent_id after all categories exist
UPDATE catalog.categories cc
SET parent_id = parent.id
FROM legacy.categories lc
JOIN catalog.categories parent ON parent.legacy_id = lc.parent_id::bigint
WHERE cc.legacy_id = lc.id::bigint
  AND lc.parent_id IS NOT NULL AND lc.parent_id <> '0'
  AND cc.parent_id IS NULL;

-- Category translations
INSERT INTO catalog.category_translations (category_id, language_code, name)
SELECT cc.id, ct.lang, ct.name
FROM legacy.category_translations ct
JOIN catalog.categories cc ON cc.legacy_id = ct.category_id::bigint
WHERE EXISTS (SELECT 1 FROM geo.languages gl WHERE gl.code = ct.lang)
ON CONFLICT (category_id, language_code) DO NOTHING;

-- Brands
INSERT INTO catalog.brands (legacy_id, name, slug, is_active)
SELECT b.id::bigint, b.name,
       COALESCE(NULLIF(b.slug, ''), 'brand-' || b.id),
       true
FROM legacy.brands b
ON CONFLICT (legacy_id) DO NOTHING;

-- Brand translations
INSERT INTO catalog.brand_translations (brand_id, language_code, name)
SELECT cb.id, bt.lang, bt.name
FROM legacy.brand_translations bt
JOIN catalog.brands cb ON cb.legacy_id = bt.brand_id::bigint
WHERE EXISTS (SELECT 1 FROM geo.languages gl WHERE gl.code = bt.lang)
ON CONFLICT (brand_id, language_code) DO NOTHING;

-- Attributes
INSERT INTO catalog.attributes (legacy_id, code, name, sort_order)
SELECT a.id::bigint,
       COALESCE(NULLIF(lower(replace(a.name, ' ', '_')), ''), 'attr_' || a.id),
       COALESCE(a.name, 'Attribute ' || a.id),
       0
FROM legacy.attributes a
ON CONFLICT (legacy_id) DO NOTHING;

-- Attribute values
INSERT INTO catalog.attribute_values (legacy_id, attribute_id, value, sort_order)
SELECT av.id::bigint, ca.id, av.value, 0
FROM legacy.attribute_values av
JOIN catalog.attributes ca ON ca.legacy_id = av.attribute_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Category-attribute mapping
INSERT INTO catalog.category_attributes (category_id, attribute_id)
SELECT cc.id, ca.id
FROM legacy.attribute_category ac
JOIN catalog.categories cc ON cc.legacy_id = ac.category_id::bigint
JOIN catalog.attributes ca ON ca.legacy_id = ac.attribute_id::bigint
ON CONFLICT (category_id, attribute_id) DO NOTHING;

-- Products
-- Determine the default currency (first active currency or BDT)
DO $$
DECLARE
    default_currency char(3);
BEGIN
    SELECT code INTO default_currency FROM geo.currencies WHERE is_active LIMIT 1;
    IF default_currency IS NULL THEN default_currency := 'BDT'; END IF;

    EXECUTE format($q$
    INSERT INTO catalog.products (legacy_id, shop_id, brand_id, name, slug, description,
        product_type, status, published_at, created_at, updated_at)
    SELECT p.id::bigint,
           ss.id,
           cb.id,
           p.name,
           COALESCE(NULLIF(left(p.slug, 200), ''), 'product-' || p.id),
           p.description,
           CASE WHEN p.digital::int = 1 THEN 'digital' ELSE 'physical' END,
           CASE
               WHEN p.draft::int = 1 THEN 'draft'
               WHEN p.approved::int = 0 THEN 'pending'
               WHEN p.published::int = 1 THEN 'published'
               ELSE 'draft'
           END,
           CASE WHEN p.published::int = 1 THEN p.created_at::timestamptz END,
           p.created_at::timestamptz,
           p.updated_at::timestamptz
    FROM legacy.products p
    LEFT JOIN identity.users iu ON iu.legacy_id = p.user_id::bigint
    LEFT JOIN sellers.profiles sp ON sp.user_id = iu.id
    LEFT JOIN sellers.shops ss ON ss.seller_id = sp.id
    LEFT JOIN catalog.brands cb ON cb.legacy_id = p.brand_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$);

    -- Real variants: each legacy.product_stocks row becomes one variant.
    -- The option string is kept in option_values->>'variant' so order items can
    -- be matched back to the exact variant by their stored variation string.
    EXECUTE format($q$
    INSERT INTO catalog.variants (legacy_id, product_id, sku, option_values, currency,
        price_minor, weight_grams, is_active, created_at, updated_at)
    SELECT ps.id::bigint,
           cp.id,
           COALESCE(NULLIF(ps.sku, ''), 'PS') || '-' || ps.id,
           jsonb_build_object('variant', COALESCE(ps.variant, '')),
           %L,
           round(ps.price::numeric * 100)::bigint,
           CASE WHEN p.weight ~ '^[0-9.]+$' AND p.weight::numeric > 0
                THEN round(p.weight::numeric * 1000)::int ELSE NULL END,
           COALESCE(NULLIF(p.published, '')::int, 1) = 1,
           ps.created_at::timestamptz,
           ps.updated_at::timestamptz
    FROM legacy.product_stocks ps
    JOIN legacy.products p ON p.id = ps.product_id
    JOIN catalog.products cp ON cp.legacy_id = ps.product_id::bigint
    ON CONFLICT (legacy_id) DO NOTHING
    $q$, default_currency);

    -- Fallback variant for products that have no product_stocks rows at all.
    -- legacy_id is left NULL so it never collides with a real stock row's id.
    EXECUTE format($q$
    INSERT INTO catalog.variants (product_id, sku, currency, price_minor,
        weight_grams, is_active, created_at, updated_at)
    SELECT cp.id,
           'PROD-' || p.id,
           %L,
           round(p.unit_price::numeric * 100)::bigint,
           CASE WHEN p.weight ~ '^[0-9.]+$' AND p.weight::numeric > 0
                THEN round(p.weight::numeric * 1000)::int ELSE NULL END,
           COALESCE(NULLIF(p.published, '')::int, 1) = 1,
           p.created_at::timestamptz,
           p.updated_at::timestamptz
    FROM legacy.products p
    JOIN catalog.products cp ON cp.legacy_id = p.id::bigint
    WHERE NOT EXISTS (SELECT 1 FROM legacy.product_stocks ps WHERE ps.product_id = p.id)
      AND NOT EXISTS (SELECT 1 FROM catalog.variants cv WHERE cv.product_id = cp.id)
    $q$, default_currency);

    -- Inventory for real variants from product_stocks.qty
    INSERT INTO catalog.inventory_balances (variant_id, on_hand, reserved, updated_at)
    SELECT cv.id, GREATEST(COALESCE(NULLIF(ps.qty, '')::bigint, 0), 0), 0, now()
    FROM legacy.product_stocks ps
    JOIN catalog.variants cv ON cv.legacy_id = ps.id::bigint
    ON CONFLICT (variant_id) DO NOTHING;

    -- Inventory for fallback variants from products.current_stock
    INSERT INTO catalog.inventory_balances (variant_id, on_hand, reserved, updated_at)
    SELECT cv.id, GREATEST(COALESCE(NULLIF(p.current_stock, '')::bigint, 0), 0), 0, now()
    FROM legacy.products p
    JOIN catalog.products cp ON cp.legacy_id = p.id::bigint
    JOIN catalog.variants cv ON cv.product_id = cp.id AND cv.legacy_id IS NULL
    WHERE NOT EXISTS (SELECT 1 FROM catalog.inventory_balances ib WHERE ib.variant_id = cv.id)
    ON CONFLICT (variant_id) DO NOTHING;
END $$;

-- Taxes (legacy taxes table carries only name + status; per-product rate lives in product_taxes)
INSERT INTO catalog.taxes (legacy_id, name, rate_percent, is_active)
SELECT t.id::bigint, t.name, 0, COALESCE(NULLIF(t.tax_status, '')::int, 1) = 1
FROM legacy.taxes t
ON CONFLICT (legacy_id) DO NOTHING;

INSERT INTO catalog.product_taxes (product_id, tax_id)
SELECT cp.id, ct.id
FROM legacy.product_taxes pt
JOIN catalog.products cp ON cp.legacy_id = pt.product_id::bigint
JOIN catalog.taxes ct ON ct.legacy_id = pt.tax_id::bigint
ON CONFLICT (product_id, tax_id) DO NOTHING;

-- Wholesale tiers (wholesale_prices.product_stock_id → variant.legacy_id)
INSERT INTO catalog.wholesale_tiers (legacy_id, variant_id, minimum_quantity, price_minor)
SELECT wp.id::bigint, cv.id,
       GREATEST(COALESCE(NULLIF(wp.min_qty, '')::int, 1), 1),
       round(wp.price::numeric * 100)::bigint
FROM legacy.wholesale_prices wp
JOIN catalog.variants cv ON cv.legacy_id = wp.product_stock_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Product queries (customer Q&A)
INSERT INTO catalog.product_queries (legacy_id, product_id, user_id, question, answer, status, created_at)
SELECT pq.id::bigint,
       cp.id,
       iu.id,
       pq.question,
       pq.reply,
       CASE WHEN pq.reply IS NOT NULL AND pq.reply <> '' THEN 'answered' ELSE 'open' END,
       COALESCE(pq.created_at::timestamptz, now())
FROM legacy.product_queries pq
JOIN catalog.products cp ON cp.legacy_id = pq.product_id::bigint
LEFT JOIN identity.users iu ON iu.legacy_id = pq.customer_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Wishlists (canonical catalog.wishlists)
INSERT INTO catalog.wishlists (user_id, product_id, created_at)
SELECT iu.id, cp.id, COALESCE(w.created_at::timestamptz, now())
FROM legacy.wishlists w
JOIN identity.users iu ON iu.legacy_id = w.user_id::bigint
JOIN catalog.products cp ON cp.legacy_id = w.product_id::bigint
ON CONFLICT (user_id, product_id) DO NOTHING;

-- Reviews (canonical catalog.reviews)
INSERT INTO catalog.reviews (legacy_id, product_id, user_id, rating, body, status, created_at)
SELECT r.id::bigint,
       cp.id,
       iu.id,
       GREATEST(LEAST(COALESCE(NULLIF(r.rating, '')::int, 5), 5), 1),
       r.comment,
       CASE WHEN COALESCE(NULLIF(r.status, '')::int, 1) = 1 THEN 'published' ELSE 'pending' END,
       COALESCE(r.created_at::timestamptz, now())
FROM legacy.reviews r
JOIN catalog.products cp ON cp.legacy_id = r.product_id::bigint
JOIN identity.users iu ON iu.legacy_id = r.user_id::bigint
ON CONFLICT (product_id, user_id) DO NOTHING;

-- Product-category mapping
INSERT INTO catalog.product_categories (product_id, category_id, is_primary)
SELECT cp.id, cc.id, true
FROM legacy.products p
JOIN catalog.products cp ON cp.legacy_id = p.id::bigint
JOIN catalog.categories cc ON cc.legacy_id = p.category_id::bigint
ON CONFLICT (product_id, category_id) DO NOTHING;

-- Additional product categories from legacy.product_categories
INSERT INTO catalog.product_categories (product_id, category_id, is_primary)
SELECT cp.id, cc.id, false
FROM legacy.product_categories pc
JOIN catalog.products cp ON cp.legacy_id = pc.product_id::bigint
JOIN catalog.categories cc ON cc.legacy_id = pc.category_id::bigint
ON CONFLICT (product_id, category_id) DO NOTHING;

-- Product translations
INSERT INTO catalog.product_translations (product_id, language_code, name, description)
SELECT cp.id, pt.lang, pt.name, pt.description
FROM legacy.product_translations pt
JOIN catalog.products cp ON cp.legacy_id = pt.product_id::bigint
WHERE EXISTS (SELECT 1 FROM geo.languages gl WHERE gl.code = pt.lang)
ON CONFLICT (product_id, language_code) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'categories', legacy_id, 'catalog.categories', id FROM catalog.categories WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'brands', legacy_id, 'catalog.brands', id FROM catalog.brands WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'products', legacy_id, 'catalog.products', id FROM catalog.products WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'attributes', legacy_id, 'catalog.attributes', id FROM catalog.attributes WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'product_stocks', legacy_id, 'catalog.variants', id FROM catalog.variants WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'taxes', legacy_id, 'catalog.taxes', id FROM catalog.taxes WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'product_queries', legacy_id, 'catalog.product_queries', id FROM catalog.product_queries WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'reviews', legacy_id, 'catalog.reviews', id FROM catalog.reviews WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
