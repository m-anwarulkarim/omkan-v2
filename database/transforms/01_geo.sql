-- 01: Geography — countries, states, cities, areas, zones, currencies, languages, translations.
-- Depends on: legacy staging tables populated by cmd/import-legacy.
-- Idempotent: uses ON CONFLICT (legacy_id) DO NOTHING.

BEGIN;

-- Zones (referenced by countries)
INSERT INTO geo.zones (legacy_id, name, is_active)
SELECT z.id::bigint, z.name, z.status::int = 1
FROM legacy.zones z
ON CONFLICT (legacy_id) DO NOTHING;

-- Countries
INSERT INTO geo.countries (legacy_id, code, name, is_active)
SELECT c.id::bigint, c.code, c.name, c.status::int = 1
FROM legacy.countries c
WHERE c.deleted_at IS NULL
ON CONFLICT (legacy_id) DO NOTHING;

-- States
INSERT INTO geo.states (legacy_id, country_id, name, is_active)
SELECT s.id::bigint, gc.id, s.name, s.status::int = 1
FROM legacy.states s
JOIN geo.countries gc ON gc.legacy_id = s.country_id::bigint
WHERE s.deleted_at IS NULL
ON CONFLICT (legacy_id) DO NOTHING;

-- Cities
INSERT INTO geo.cities (legacy_id, state_id, name, is_active)
SELECT c.id::bigint, gs.id, c.name, c.status::int = 1
FROM legacy.cities c
JOIN geo.states gs ON gs.legacy_id = c.state_id::bigint
WHERE c.deleted_at IS NULL
ON CONFLICT (legacy_id) DO NOTHING;

-- Areas
INSERT INTO geo.areas (legacy_id, city_id, name, is_active)
SELECT a.id::bigint, gc.id, a.name, a.status::int = 1
FROM legacy.areas a
JOIN geo.cities gc ON gc.legacy_id = a.city_id::bigint
WHERE a.deleted_at IS NULL
ON CONFLICT (legacy_id) DO NOTHING;

-- Currencies
INSERT INTO geo.currencies (code, legacy_id, name, symbol, is_active)
SELECT UPPER(c.code), c.id::bigint, c.name, c.symbol, c.status::int = 1
FROM legacy.currencies c
WHERE c.code IS NOT NULL AND length(c.code) <= 3
ON CONFLICT (code) DO NOTHING;

-- Languages
INSERT INTO geo.languages (code, legacy_id, name, is_active, is_default)
SELECT l.code, l.id::bigint, l.name, l.status::int = 1, false
FROM legacy.languages l
ON CONFLICT (code) DO NOTHING;

-- App translations → geo.ui_translations
INSERT INTO geo.ui_translations (language_code, translation_key, translation_value, source)
SELECT t.lang, t.lang_key, t.lang_value, 'legacy'
FROM legacy.app_translations t
WHERE t.lang IS NOT NULL AND t.lang_key IS NOT NULL AND t.lang_value IS NOT NULL
  AND EXISTS (SELECT 1 FROM geo.languages gl WHERE gl.code = t.lang)
ON CONFLICT (language_code, translation_key, source) DO NOTHING;

-- Record id_map entries for geo tables
INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'countries', legacy_id, 'geo.countries', id FROM geo.countries WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'states', legacy_id, 'geo.states', id FROM geo.states WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'cities', legacy_id, 'geo.cities', id FROM geo.cities WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'areas', legacy_id, 'geo.areas', id FROM geo.areas WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

INSERT INTO legacy.id_map (source_table, source_row_id, target_entity, target_id)
SELECT 'zones', legacy_id, 'geo.zones', id FROM geo.zones WHERE legacy_id IS NOT NULL
ON CONFLICT (source_table, source_row_id, target_entity) DO NOTHING;

COMMIT;
