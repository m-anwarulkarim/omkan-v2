# Database implementation record

Checked: 2026-12-24 (Asia/Dhaka). This page distinguishes generated schema and tested code from an executed data migration. The source is the dated, read-only `install`/live inventory in [11](./source-audit/11_LIVE_DATABASE_SCHEMA.md), [17](../plans/17_TABLE_MIGRATION_CHECKLIST.md) and [25](./source-audit/25_LIVE_DATABASE_CONSTRAINTS.md).

## Implemented in `omkan-v2`

| Part | File | State |
| --- | --- | --- |
| Platform tables | `database/migrations/000001_platform.up.sql` | Migration code exists; not applied to a running PostgreSQL instance in this workspace |
| Source staging | `database/migrations/000002_legacy_staging.up.sql` | Generated for all 160 tables and 1,513 columns; original type/null/key/extra metadata and 184 indexes/5 foreign keys recorded; not applied yet |
| Source manifest | `database/source/manifest.json` | Generated from the inventory; coverage check passes |
| Importer | `backend/cmd/import-legacy` | Compiles; opens a read-only repeatable-read MySQL snapshot, checks column/index/foreign-key schema drift, streams rows into `legacy` via PostgreSQL COPY, checks target counts and records a stream digest. It does not modify MySQL. Not run against live data. |
| Reproducibility check | `node database/tools/generate-legacy-schema.mjs --check` | Compares generated SQL/manifest with the documentation |
| Target domain schema | `database/migrations/000003`–`000011` | Customer, seller, rider, admin and shared domain tables are defined; structural checker passes; PostgreSQL execution and source-field transforms are pending |
| Source domain decisions | `database/source/domain-map.json` | All 160 live tables have one proposed target domain or archive decision; column-level mapping remains pending |

The staging schema stores source values as `text` (or `bytea` for binary types, if any appear later). It preserves nulls and source identifiers and keeps the original MySQL type metadata. It is a **value staging layer**, not a claim that PostgreSQL has MySQL's collation, defaults or index behavior. Source uniqueness is recorded as metadata first; target constraints follow duplicate and collation review.

## Not completed

No live row has been copied into v2; no migration has been applied to PostgreSQL here. The target domain tables are defined in SQL, but transformation decisions for all 1,513 fields, populated source-to-target ID maps, financial reconciliation, runtime constraint validation and production cutover remain open. The schema inventory alone cannot prove those results. This is **not end-to-end database completion** yet.

Execution instructions are in the [database execution plan](../plans/35_DATABASE_EXECUTION.md).



