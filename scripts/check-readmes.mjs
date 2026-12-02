#!/usr/bin/env node
// Verifies the README system described in .agents/skills/readme-system/SKILL.md.
// The root README ships EN/VI/CN; package READMEs are English-only in this phase.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://github.com/zealakit/treeview/blob/main";
const rootFiles = ["README.md", "README_VI.md", "README_CN.md"];
const units = [
  { dir: "", name: "Zealakit TreeView", files: rootFiles },
  ...["core", "vanilla", "react", "vue", "svelte"].map((pkg) => ({
    dir: `packages/${pkg}`,
    name: JSON.parse(
      readFileSync(join(root, "packages", pkg, "package.json"), "utf8"),
    ).name,
    files: rootFiles,
  })),
];

const errors = [];
const fail = (message) => errors.push(message);

const strip = (text) => text.replace(/```[\s\S]*?```/g, "");
const headings = (text) =>
  [...text.matchAll(/^(#{1,6}) (.+)$/gm)].map(
    (match) => `${match[1]} ${match[2]}`,
  );
const codeBlocks = (text) =>
  [...text.matchAll(/```(\w*)\n([\s\S]*?)```/g)].map((match) => match[0]);
const tableShapes = (text) =>
  strip(text)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => (line.match(/(?<!\\)\|/g) ?? []).length);

for (const unit of units) {
  const texts = {};
  for (const file of unit.files) {
    const path = join(root, unit.dir, file);
    if (!existsSync(path)) {
      fail(`${join(unit.dir, file)} is missing`);
      continue;
    }
    texts[file] = readFileSync(path, "utf8");
  }
  const english = texts["README.md"];
  if (!english) continue;
  if (!english.startsWith(`# ${unit.name}\n`)) {
    fail(`${join(unit.dir, "README.md")}: H1 must be "# ${unit.name}"`);
  }

  for (const file of unit.files) {
    const text = texts[file];
    if (!text) continue;
    const where = join(unit.dir, file);
    const prose = strip(text);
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
    }
    for (const match of prose.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      if (!match[1].startsWith("https://")) {
        fail(`${where}: image must use an absolute URL`);
      }
    }
    if (file !== "README.md") {
      if (
        JSON.stringify(headings(prose)) !==
        JSON.stringify(headings(strip(english)))
      ) {
        fail(`${where}: headings differ from README.md`);
      }
      if (
        JSON.stringify(codeBlocks(text)) !== JSON.stringify(codeBlocks(english))
      ) {
        fail(`${where}: code blocks differ from README.md`);
      }
      if (
        JSON.stringify(tableShapes(text)) !==
        JSON.stringify(tableShapes(english))
      ) {
        fail(`${where}: table shapes differ from README.md`);
      }
    }
  }
  if (unit.dir === "") {
    const switcher = `${base}/README.md`;
    if (!english.includes(switcher))
      fail("README.md: missing language switcher");
    for (const file of ["README_VI.md", "README_CN.md"]) {
      const text = texts[file] ?? "";
      for (const suffix of rootFiles) {
        if (!text.includes(`](${base}/${suffix})`)) {
          fail(`${file}: language switcher misses ${suffix}`);
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`README check passed (${units.length} units, root in EN/VI/CN).`);
