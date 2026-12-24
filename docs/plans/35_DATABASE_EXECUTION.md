# Database execution plan

This is planned work. The code and static checks already done are recorded in [database implementation](../completed/28_DATABASE_IMPLEMENTATION.md).

## Steps to execute after a target PostgreSQL instance is available

1. Make a consistent, encrypted source backup and test a restore outside this repository. Use a **read-only** MySQL user for import and a private, protected PostgreSQL destination. Do not paste DSNs into docs or terminal history.
2. Run `backend/cmd/migrate` with `DATABASE_URL` against the target. It reads `database/migrations` (`DATABASE_MIGRATIONS_DIR` inside containers). Check `schema_migrations` for all 17 files, including the role-code seed and product shipping rules. The current computer has no running Docker daemon, so this SQL has not been executed here.
   After migration, run the built `bootstrap-admin` executable with `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_NAME`, and `ADMIN_PASSWORD` in deployment secrets. Test login and refresh against PostgreSQL/Redis and confirm current role and account status checks. Never place the password in a command argument or checked-in file.
3. Set `SOURCE_MYSQL_DSN` in a local secret environment with `charset=utf8mb4&parseTime=false` and `DATABASE_URL` to the target. First run `go run ./cmd/import-legacy --validate-only` from `backend` to check source schema without a target connection. Then run `go run ./cmd/import-legacy` to import. It fails on source drift or an already populated staging table. `--table=orders` scopes validation/import to one documented table for controlled recovery. Use `--replace-staging` only for an intentional re-import after reviewing the destination; it truncates **target legacy tables only**.
4. Check staging coverage:

   ```sql
   SELECT count(*) FROM legacy.source_columns; -- expected 1513
   SELECT count(*) FROM legacy.source_indexes; -- expected 184
   SELECT count(*) FROM legacy.source_foreign_keys; -- expected 5
   SELECT count(*) FROM legacy.import_results; -- expected 160 after full import
   SELECT source_table FROM legacy.import_results WHERE source_rows <> imported_rows; -- expected 0 rows
   ```

5. Take fresh source and staged counts in the same import window. Reconcile every one of the 160 tables, including zero-row tables. Review invalid UTF-8, zero dates, legacy collations and the eight tables without primary indexes.
6. Complete the **field-level target mapping** and domain migrations in [12](./12_DATA_MIGRATION_PLAN.md). Validate IDs, links, order/stock/financial totals, translations and media. Run duplicate/replay checks, backup/restore and rollback rehearsal before any cutover.


