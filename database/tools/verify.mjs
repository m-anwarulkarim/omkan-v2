import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const dir = import.meta.dirname;
for (const [name, args] of [
  ["generate-legacy-schema.mjs", ["--check"]],
  ["generate-domain-map.mjs", ["--check"]],
  ["check-target-schema.mjs", []],
]) {
  const result = spawnSync(process.execPath, [resolve(dir, name), ...args], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
