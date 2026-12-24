import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const dir = resolve(root, "database/migrations");
const names = readdirSync(dir).filter(name => name.endsWith(".up.sql")).sort();
const created = new Set();
const indexes = new Set();
const errors = [];
for (const name of names) {
  const sql = readFileSync(resolve(dir, name), "utf8").replace(/^--.*$/gm, "");
  const statements = sql.split(/;\s*(?:\r?\n|$)/).map(s => s.trim()).filter(Boolean);
  for (const statement of statements) {
    const create = statement.match(/^CREATE TABLE(?: IF NOT EXISTS)?\s+([a-z_][a-z0-9_]*(?:\.(?:"[a-z_][a-z0-9_]*"|[a-z_][a-z0-9_]*))?)\s*\(/i);
    const alter = statement.match(/^ALTER TABLE\s+([a-z_][a-z0-9_.]*)\s+/i);
    const index = statement.match(/^CREATE (?:UNIQUE )?INDEX(?: IF NOT EXISTS)?\s+([a-z_][a-z0-9_]*)\s+ON\s+([a-z_][a-z0-9_.]*)/i);
    if (create) {
      const normalized = create[1].replaceAll('"', "");
      const table = normalized.includes(".") ? normalized : `public.${normalized}`;
      if (created.has(table)) errors.push(`${name}: duplicate table ${table}`);
      created.add(table);
    }
    if (alter && !created.has(alter[1].includes(".") ? alter[1] : `public.${alter[1]}`)) errors.push(`${name}: ALTER before CREATE ${alter[1]}`);
    if (index) {
      const schema = index[2].includes(".") ? index[2].split(".")[0] : "public";
      const key = `${schema}.${index[1]}`;
      if (indexes.has(key)) errors.push(`${name}: duplicate index ${key}`);
      indexes.add(key);
    }
    for (const [, ref] of statement.matchAll(/\bREFERENCES\s+([a-z_][a-z0-9_.]*)\s*\(/gi)) {
      const table = ref.includes(".") ? ref : `public.${ref}`;
      if (!created.has(table)) errors.push(`${name}: reference before CREATE ${table}`);
    }
    let depth = 0;
    let quote = false;
    for (let i = 0; i < statement.length; i++) {
      const char = statement[i];
      if (char === "'" && statement[i + 1] === "'") { i++; continue; }
      if (char === "'") { quote = !quote; continue; }
      if (quote) continue;
      if (char === "(") depth++;
      if (char === ")") depth--;
      if (depth < 0) { errors.push(`${name}: unbalanced parentheses`); break; }
    }
    if (depth !== 0 || quote) errors.push(`${name}: unbalanced SQL statement`);
  }
}
if (errors.length) { for (const error of errors) console.error(error); process.exitCode = 1; }
else console.log(`Checked ${names.length} migrations, ${created.size} tables and ${indexes.size} index names.`);
