-- 17: Internationalization — all remaining *_translations tables plus the
-- general UI string table, captured faithfully in one generic store.
-- Category/brand/product/page translations already have dedicated targets (04/08).
-- Depends on: 08_content.sql (content schema).

BEGIN;

CREATE SCHEMA IF NOT EXISTS content;

-- Generic per-entity translation store. payload holds the translated field(s)
-- for one (entity, language) pair, keyed by the original source table.
CREATE TABLE IF NOT EXISTS content.translations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_table text NOT NULL,
    entity_legacy_id bigint NOT NULL,
    lang text NOT NULL,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (source_table, entity_legacy_id, lang)
);
CREATE INDEX IF NOT EXISTS content_translations_lookup_idx
    ON content.translations (source_table, entity_legacy_id);

-- General UI language strings (key/value). Kept separate from entity translations.
CREATE TABLE IF NOT EXISTS content.ui_strings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), legacy_id bigint UNIQUE,
    lang text, lang_key text, lang_value text,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (lang, lang_key)
);

-- Helper note: each insert below maps one legacy translation table into the
-- generic store, naming its translated field(s) inside payload.

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'area_translations', t.area_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.area_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'city_translations', t.city_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.city_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'attribute_translations', t.attribute_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.attribute_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'custom_label_translations', t.custom_label_id::bigint, t.lang,
       jsonb_build_object('text', t.text), COALESCE(t.created_at::timestamptz, now())
FROM legacy.custom_label_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'customer_package_translations', t.customer_package_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.customer_package_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'customer_product_translations', t.customer_product_id::bigint, t.lang,
       jsonb_build_object('name', t.name, 'unit', t.unit, 'description', t.description),
       COALESCE(t.created_at::timestamptz, now())
FROM legacy.customer_product_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'note_translations', t.note_id::bigint, t.lang,
       jsonb_build_object('description', t.description), COALESCE(t.created_at::timestamptz, now())
FROM legacy.note_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'notification_type_translations', t.notification_type_id::bigint, t.lang,
       jsonb_build_object('name', t.name, 'default_text', t.default_text),
       COALESCE(t.created_at::timestamptz, now())
FROM legacy.notification_type_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'refund_reason_translations', t.refund_reason_id::bigint, t.lang,
       jsonb_build_object('reason', t.reason), COALESCE(t.created_at::timestamptz, now())
FROM legacy.refund_reason_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'role_translations', t.role_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.role_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'warranty_translations', t.warranty_id::bigint, t.lang,
       jsonb_build_object('text', t.text), COALESCE(t.created_at::timestamptz, now())
FROM legacy.warranty_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'top_banner_translations', t.top_banner_id::bigint, t.lang,
       jsonb_build_object('text', t.text), COALESCE(t.created_at::timestamptz, now())
FROM legacy.top_banner_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'flash_deal_translations', t.flash_deal_id::bigint, t.lang,
       jsonb_build_object('title', t.title), COALESCE(t.created_at::timestamptz, now())
FROM legacy.flash_deal_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'pickup_point_translations', t.pickup_point_id::bigint, t.lang,
       jsonb_build_object('name', t.name, 'address', t.address),
       COALESCE(t.created_at::timestamptz, now())
FROM legacy.pickup_point_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

INSERT INTO content.translations (source_table, entity_legacy_id, lang, payload, created_at)
SELECT 'element_translations', t.element_id::bigint, t.lang,
       jsonb_build_object('name', t.name), COALESCE(t.created_at::timestamptz, now())
FROM legacy.element_translations t
ON CONFLICT (source_table, entity_legacy_id, lang) DO NOTHING;

-- General UI strings
INSERT INTO content.ui_strings (legacy_id, lang, lang_key, lang_value, created_at)
SELECT tr.id::bigint, tr.lang, tr.lang_key, tr.lang_value, COALESCE(tr.created_at::timestamptz, now())
FROM legacy.translations tr
WHERE tr.lang IS NOT NULL AND tr.lang_key IS NOT NULL
ON CONFLICT (lang, lang_key) DO NOTHING;

COMMIT;
