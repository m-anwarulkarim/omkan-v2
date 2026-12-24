# Database workspace

Database artifacts are kept here, separate from the Go API and frontend.

| Folder | Purpose |
| --- | --- |
| `migrations/` | Ordered PostgreSQL schema migrations. The Go runner in `backend/cmd/migrate` executes these files and verifies checksums. |
| `source/` | Generated manifest of the documented live MySQL tables, columns, indexes and foreign keys. |
| `tools/` | Reproducible source-inventory-to-staging generator. Run `node database/tools/generate-legacy-schema.mjs --check` from the project root. |
| `reconciliation/` | Read-only SQL checks for staging and target-domain totals after import. |

The target domain migrations cover identity/geography, sellers/catalog, shipping/cart/orders, payments/loyalty/refunds, riders/couriers, content/marketing, support/notifications and addon domains. `source/domain-map.json` assigns each of the 160 live source tables to one proposed target domain or archive. Run `node database/tools/verify.mjs` for all generator, mapping and structural checks. See [target database schema](../docs/plans/29_TARGET_DATABASE_SCHEMA.md) for role coverage.

The Go importer remains in `backend/cmd/import-legacy` because it is executable application code. It reads `database/source/manifest.json` and imports to the `legacy` PostgreSQL schema. Run it only after the source is backed up and the target is ready. The source MySQL account must be read-only.

Implemented files and static checks are documented in the [database implementation record](../docs/completed/28_DATABASE_IMPLEMENTATION.md); remaining execution and field mapping are in the [database plan](../docs/plans/35_DATABASE_EXECUTION.md). No live rows have been imported into v2 yet.
