#!/usr/bin/env node
/**
 * Vendor the internal core build into an adapter's `dist`.
 *
 * `@zealakit/treeview-core` is private and never published. Adapters import it
 * in source and their build vendors the compiled core next to their own output:
 *
 *   - copies `packages/core/dist` to `<adapter>/dist/vendor/core`,
 *   - rewrites every `@zealakit/treeview-core` specifier in the emitted `.js`,
 *     `.d.ts` and `.svelte` files to the matching relative path,
 *   - leaves the package manifest alone: core is a devDependency, so a packed
 *     adapter has no dependency on it.
 *
 * Usage: `node scripts/vendor-core.mjs packages/react` (run by each adapter build).
 */
import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const coreDist = join(root, "packages", "core", "dist");
const SPECIFIER_RE = /(["'])@zealakit\/treeview-core\1/g;

/** Rewrite core specifiers in one directory tree. */
function rewrite(dir, vendorPath) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === "vendor") {
        continue;
      }
      rewrite(full, vendorPath);
      continue;
    }
    // `.svelte` too: svelte-package ships components as source.
    if (!/\.(?:js|d\.ts|svelte)$/.test(entry)) {
      continue;
    }
    const source = readFileSync(full, "utf8");
    if (!source.includes("@zealakit/treeview-core")) {
      continue;
    }
    // Keep the `.js` extension: the emitted code is ESM and Node resolves the
    // relative specifier literally.
    const replacement = relative(dirname(full), join(vendorPath, "index.js"))
      .split(sep)
      .join("/");
    const next = source.replace(
      SPECIFIER_RE,
      JSON.stringify(
        `${replacement.startsWith(".") ? replacement : `./${replacement}`}`,
      ),
    );
    writeFileSync(full, next);
  }
}

const target = process.argv[2];
if (target === undefined) {
  console.error("usage: node scripts/vendor-core.mjs <adapter package dir>");
  process.exit(1);
}
if (target === "packages/core") {
  console.error("vendor-core: core does not vendor itself");
  process.exit(1);
}

const adapterDist = join(root, target, "dist");
if (!existsSync(adapterDist)) {
  console.error(
    `vendor-core: ${adapterDist} does not exist; build the adapter first`,
  );
  process.exit(1);
}
if (!existsSync(coreDist)) {
  console.error("vendor-core: core is not built; run the core build first");
  process.exit(1);
}

const vendorPath = join(adapterDist, "vendor", "core");
rmSync(join(adapterDist, "vendor"), { recursive: true, force: true });
cpSync(coreDist, vendorPath, { recursive: true });
rewrite(adapterDist, vendorPath);

console.log(`vendor-core: vendored ${relative(root, vendorPath)}`);
