#!/usr/bin/env node
// Verifies the README system described in .agents/skills/readme-system/SKILL.md.
// MVP ships English READMEs only; the checker is the source of truth for structure.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://github.com/zealakit/treeview/blob/main";
const units = [
  { dir: "", name: "Zealakit TreeView" },
  ...["vanilla", "react", "vue", "svelte"].map((pkg) => ({
    dir: `packages/${pkg}`,
    name: JSON.parse(
      readFileSync(join(root, "packages", pkg, "package.json"), "utf8"),
    ).name,
  })),
];

const errors = [];
const fail = (message) => errors.push(message);

const strip = (text) => text.replace(/```[\s\S]*?```/g, "");

for (const { dir, name } of units) {
  const path = join(root, dir, "README.md");
  if (!existsSync(path)) {
    fail(`${join(dir, "README.md")} is missing`);
    continue;
  }
  const text = readFileSync(path, "utf8");
  const prose = strip(text);
  const where = join(dir, "README.md");

  if (!text.startsWith(`# ${name}\n`)) {
    fail(`${where}: H1 must be "# ${name}"`);
  }
  if (!prose.includes("> **Note**")) fail(`${where}: missing > **Note**`);
  if (/\bTODO\b/.test(prose)) fail(`${where}: contains TODO`);
  if (/\bTBD\b/.test(prose)) fail(`${where}: contains TBD`);

  for (const match of prose.matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1];
    if (
      !target.startsWith("https://") &&
      !target.startsWith("#") &&
      !target.startsWith("mailto:")
    ) {
      fail(`${where}: relative link found (${target})`);
    }
    if (
      target.startsWith("https://github.com/") &&
      !target.includes("/blob/")
    ) {
      fail(`${where}: GitHub link must point at a blob (${target})`);
    }
  }
  for (const match of prose.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    if (!match[1].startsWith("https://")) {
      fail(`${where}: image must use an absolute URL`);
    }
  }
  if (!dir && !prose.includes(base)) {
    fail(`${where}: root README must link the repository at ${base}`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`README check passed (${units.length} English files).`);
