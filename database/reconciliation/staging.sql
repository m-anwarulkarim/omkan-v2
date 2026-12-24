-- Run after a complete legacy import. Counts are source inventory expectations.
SELECT count(*) AS source_columns FROM legacy.source_columns; -- 1513
SELECT count(*) AS source_indexes FROM legacy.source_indexes; -- 184
SELECT count(*) AS source_foreign_keys FROM legacy.source_foreign_keys; -- 5
SELECT count(*) AS imported_tables FROM legacy.import_results; -- 160

-- Must return no rows after all tables have been imported and reconciled.
SELECT source_table, source_rows, imported_rows
FROM legacy.import_results
WHERE source_rows <> imported_rows;

-- Compare this with a fresh source snapshot taken during the import window.
SELECT source_table, source_rows, imported_rows, stream_sha256, imported_at
FROM legacy.import_results
ORDER BY source_table;
