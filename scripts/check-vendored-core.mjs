#!/usr/bin/env node
/**
 * No published adapter may import the private `@zealakit/treeview-core`.
 *
 * Core is never published, so any specifier left in an adapter's `dist` fails at
 * the consumer's install. Tests inside the workspace cannot see this, because the
 * package resolves there. Every file that ships is scanned (including `.svelte`),
 * and every relative import of the vendored copy must point at a real file.
 *
 * Usage: `node scripts/check-vendored-core.mjs` (after `pnpm build`).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packagesDir = join(root, "packages");
const CORE_IMPORT_RE =
  /(?:from\s*|import\s*\(?\s*|require\(\s*)["']@zealakit\/treeview-core(?:\/[^"']*)?["']/;
const VENDOR_IMPORT_RE =
  /["'](\.{1,2}\/(?:[^"']*\/)?vendor\/core\/[^"']+)["']/g;

/** Every file under a directory. */
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
}

const failures = [];
let checked = 0;
for (const name of readdirSync(packagesDir)) {
  const manifestPath = join(packagesDir, name, "package.json");
  if (!existsSync(manifestPath)) {
    continue;
  }
  if (JSON.parse(readFileSync(manifestPath, "utf8")).private === true) {
    continue;
  }
  const dist = join(packagesDir, name, "dist");
  if (!existsSync(dist)) {
    failures.push(`packages/${name}/dist is missing; run the build first`);
    continue;
  }
  checked += 1;
  for (const file of files(dist)) {
    if (!/\.(?:js|ts|svelte)$/.test(file)) {
      continue;
    }
    const source = readFileSync(file, "utf8");
    const where = relative(root, file);
    if (CORE_IMPORT_RE.test(source)) {
      failures.push(`${where} imports the private core`);
    }
    for (const [, specifier] of source.matchAll(VENDOR_IMPORT_RE)) {
      if (!existsSync(join(dirname(file), specifier))) {
        failures.push(`${where} imports a missing file: ${specifier}`);
      }
    }
  }
}

if (failures.length > 0 || checked === 0) {
  console.error(failures.join("\n") || "no published package was checked");
  process.exit(1);
}
console.log(
  `check-vendored-core: ${checked} adapters ship no import of the private core.`,
);
