import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const sourcePath = resolve(root, "docs/completed/source-audit/11_LIVE_DATABASE_SCHEMA.md");
const checklistPath = resolve(root, "docs/plans/17_TABLE_MIGRATION_CHECKLIST.md");
const constraintsPath = resolve(root, "docs/completed/source-audit/25_LIVE_DATABASE_CONSTRAINTS.md");
const sqlPath = resolve(root, "database/migrations/000002_legacy_staging.up.sql");
const manifestPath = resolve(root, "database/source/manifest.json");
const markdown = readFileSync(sourcePath, "utf8") + "\n### `__end__`\n";
const tablePattern = /^### `([a-z][a-z0-9_]*)` \((\d+) columns\)\s*$([\s\S]*?)(?=^### `)/gm;
const columnPattern = /^\| `([a-z][a-z0-9_]*)` \| `([^`]+)` \| (YES|NO) \| ([^|]+) \| ([^|]+) \|\s*$/gm;
const tables = [];
for (const match of markdown.matchAll(tablePattern)) {
  const [, name, expectedCount, section] = match;
  const columns = [...section.matchAll(columnPattern)].map(([, column, mysqlType, nullable, key, extra]) => ({
    name: column, mysqlType, nullable: nullable === "YES", key: key.trim(), extra: extra.trim(),
    binary: /^(?:tinyblob|blob|mediumblob|longblob|binary|varbinary|bit)(?:\(|$)/i.test(mysqlType),
  }));
  if (columns.length !== Number(expectedCount)) throw new Error(`${name}: expected ${expectedCount} columns, got ${columns.length}`);
  if (new Set(columns.map(c => c.name)).size !== columns.length) throw new Error(`${name}: duplicate column`);
  tables.push({ name, columns });
}
const count = tables.reduce((total, table) => total + table.columns.length, 0);
if (tables.length !== 160 || count !== 1513 || new Set(tables.map(t => t.name)).size !== 160) {
  throw new Error(`Inventory mismatch: ${tables.length} tables, ${count} columns`);
}
const checklist = new Map([...readFileSync(checklistPath, "utf8").matchAll(/^\| \d+ \| `([a-z][a-z0-9_]*)` \| (\d+) \|/gm)].map(([, name, columns]) => [name, Number(columns)]));
if (checklist.size !== 160 || tables.some(table => checklist.get(table.name) !== table.columns.length)) {
  throw new Error("Source inventory and 160-table checklist disagree");
}
const constraints = readFileSync(constraintsPath, "utf8");
const indexSection = constraints.split("## All indexes\n")[1]?.split("## Migration checks")[0] ?? "";
const indexes = [...indexSection.matchAll(/^\| `([^`]+)` \| `([^`]+)` \| (primary|unique|nonunique) \| ([^|]+) \| `([^`]+)` \|\s*$/gm)]
  .map(([, table, name, kind, columns, method]) => ({ table, name, kind, columns: columns.trim(), method }));
const foreignKeySection = constraints.split("## Foreign-key references\n")[1]?.split("## All indexes")[0] ?? "";
const foreignKeys = [...foreignKeySection.matchAll(/^\| `([^`]+)` \| `([^`]+)` \| `([^`]+)` \| `([^`]+)` \| `([^`]+)` \|\s*$/gm)]
  .map(([, table, column, referencedTable, referencedColumn, name]) => ({ table, column, referencedTable, referencedColumn, name }));
if (indexes.length !== 184 || foreignKeys.length !== 5 || [...indexes, ...foreignKeys].some(entry => !checklist.has(entry.table))) {
  throw new Error(`Constraint inventory mismatch: ${indexes.length} indexes, ${foreignKeys.length} foreign keys`);
}
const q = value => `"${value}"`;
const lit = value => `'${String(value).replaceAll("'", "''")}'`;
const statements = [
  "-- Generated from docs/completed/source-audit/11_LIVE_DATABASE_SCHEMA.md; do not edit by hand.",
  "-- All source values are staged as text, except binary values (bytea).",
  "-- Original MySQL types and flags are retained in legacy.source_columns.",
  "CREATE SCHEMA IF NOT EXISTS legacy;",
  `CREATE TABLE legacy.source_columns (
    source_table text NOT NULL,
    ordinal_position integer NOT NULL,
    column_name text NOT NULL,
    mysql_type text NOT NULL,
    is_nullable boolean NOT NULL,
    source_key text NOT NULL,
    source_extra text NOT NULL,
    staging_type text NOT NULL,
    PRIMARY KEY (source_table, column_name),
    UNIQUE (source_table, ordinal_position)
  );`,
  `CREATE TABLE legacy.import_results (
    source_table text PRIMARY KEY,
    source_rows bigint NOT NULL CHECK (source_rows >= 0),
    imported_rows bigint NOT NULL CHECK (imported_rows >= 0),
    stream_sha256 char(64) NOT NULL,
    source_schema text NOT NULL,
    imported_at timestamptz NOT NULL DEFAULT now(),
    CHECK (source_rows = imported_rows)
  );`,
  `CREATE TABLE legacy.source_indexes (
    source_table text NOT NULL,
    index_name text NOT NULL,
    index_kind text NOT NULL,
    ordered_columns text NOT NULL,
    index_method text NOT NULL,
    PRIMARY KEY (source_table, index_name)
  );`,
  `CREATE TABLE legacy.source_foreign_keys (
    source_table text NOT NULL,
    column_name text NOT NULL,
    referenced_table text NOT NULL,
    referenced_column text NOT NULL,
    constraint_name text PRIMARY KEY
  );`,
];
for (const table of tables) {
  statements.push(`CREATE TABLE legacy.${q(table.name)} (\n  _legacy_row_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  ${table.columns.map(c => `${q(c.name)} ${c.binary ? "bytea" : "text"}${c.nullable ? "" : " NOT NULL"}`).join(",\n  ")}\n);`);
  const values = table.columns.map((c, i) => `(${lit(table.name)}, ${i + 1}, ${lit(c.name)}, ${lit(c.mysqlType)}, ${c.nullable}, ${lit(c.key)}, ${lit(c.extra)}, ${lit(c.binary ? "bytea" : "text")})`);
  statements.push(`INSERT INTO legacy.source_columns (source_table, ordinal_position, column_name, mysql_type, is_nullable, source_key, source_extra, staging_type) VALUES\n  ${values.join(",\n  ")};`);
}
statements.push(`INSERT INTO legacy.source_indexes (source_table, index_name, index_kind, ordered_columns, index_method) VALUES\n  ${indexes.map(i => `(${lit(i.table)}, ${lit(i.name)}, ${lit(i.kind)}, ${lit(i.columns)}, ${lit(i.method)})`).join(",\n  ")};`);
statements.push(`INSERT INTO legacy.source_foreign_keys (source_table, column_name, referenced_table, referenced_column, constraint_name) VALUES\n  ${foreignKeys.map(f => `(${lit(f.table)}, ${lit(f.column)}, ${lit(f.referencedTable)}, ${lit(f.referencedColumn)}, ${lit(f.name)})`).join(",\n  ")};`);
const sql = statements.join("\n\n") + "\n";
const manifest = JSON.stringify({ source: "docs/completed/source-audit/11_LIVE_DATABASE_SCHEMA.md", tableCount: 160, columnCount: 1513, indexCount: 184, foreignKeyCount: 5, tables, indexes, foreignKeys }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(sqlPath, "utf8") !== sql || readFileSync(manifestPath, "utf8") !== manifest) {
    throw new Error("Generated staging SQL or manifest is stale");
  }
  console.log(`Verified ${tables.length} staging tables and ${count} source columns.`);
} else {
  writeFileSync(sqlPath, sql, "utf8");
  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, manifest, "utf8");
  console.log(`Generated ${tables.length} staging tables and ${count} source columns.`);
}
