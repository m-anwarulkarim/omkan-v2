-- 13: Public storefront reference data — colors, units, top banners,
-- home categories, custom product labels.
-- Depends on: 01_geo.sql, 04_catalog.sql, 08_content.sql (content schema).

BEGIN;

CREATE SCHEMA IF NOT EXISTS content;

-- Catalog reference data (public filters / display)
CREATE TABLE IF NOT EXISTS catalog.colors (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text, code text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS catalog.units (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Storefront content
CREATE TABLE IF NOT EXISTS content.top_banners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    text text, link text, is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.home_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    category_id uuid REFERENCES catalog.categories(id) ON DELETE CASCADE,
    subsubcategories text, is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content.custom_labels (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    owner_id uuid REFERENCES identity.users(id) ON DELETE SET NULL,
    text text NOT NULL, background_color text, text_color text,
    seller_access boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Colors
INSERT INTO catalog.colors (legacy_id, name, code, created_at)
SELECT c.id::bigint, c.name, c.code, COALESCE(c.created_at::timestamptz, now())
FROM legacy.colors c
ON CONFLICT (legacy_id) DO NOTHING;

-- Units
INSERT INTO catalog.units (legacy_id, name, created_at)
SELECT u.id::bigint, u.name, COALESCE(u.created_at::timestamptz, now())
FROM legacy.units u
ON CONFLICT (legacy_id) DO NOTHING;

-- Top banners
INSERT INTO content.top_banners (legacy_id, text, link, is_active, created_at)
SELECT tb.id::bigint, tb.text, tb.link,
       COALESCE(NULLIF(tb.status, '')::int, 1) = 1,
       COALESCE(tb.created_at::timestamptz, now())
FROM legacy.top_banners tb
ON CONFLICT (legacy_id) DO NOTHING;

-- Home categories
INSERT INTO content.home_categories (legacy_id, category_id, subsubcategories, is_active, created_at)
SELECT hc.id::bigint, cc.id, hc.subsubcategories,
       COALESCE(NULLIF(hc.status, '')::int, 1) = 1,
       COALESCE(hc.created_at::timestamptz, now())
FROM legacy.home_categories hc
LEFT JOIN catalog.categories cc ON cc.legacy_id = hc.category_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- Custom labels
INSERT INTO content.custom_labels (legacy_id, owner_id, text, background_color,
    text_color, seller_access, is_active, created_at)
SELECT cl.id::bigint, iu.id, cl.text, cl.background_color, cl.text_color,
       COALESCE(NULLIF(cl.seller_access, '')::int, 0) = 1,
       COALESCE(NULLIF(cl.status, '')::int, 1) = 1,
       COALESCE(cl.created_at::timestamptz, now())
FROM legacy.custom_labels cl
LEFT JOIN identity.users iu ON iu.legacy_id = cl.user_id::bigint
ON CONFLICT (legacy_id) DO NOTHING;

-- id_map
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'colors', legacy_id, 'catalog.colors', id FROM catalog.colors WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'units', legacy_id, 'catalog.units', id FROM catalog.units WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'top_banners', legacy_id, 'content.top_banners', id FROM content.top_banners WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
