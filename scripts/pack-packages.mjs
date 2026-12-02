import { spawnSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, "artifacts");
const packages = [
  "@zealakit/treeview",
  "@zealakit/treeview-vanilla",
  "@zealakit/treeview-react",
  "@zealakit/treeview-vue",
  "@zealakit/treeview-svelte",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const name of packages) {
  const result = spawnSync(
    "pnpm",
    ["--filter", name, "pack", "--pack-destination", output],
    { cwd: root, stdio: "inherit" },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// A packed adapter must not carry workspace-only dev links (the engine link, the
// private core). Consumers never install devDependencies, but a published tarball
// with `link:` entries is invalid metadata.
for (const file of (await readdir(output)).filter((name) =>
  name.endsWith(".tgz"),
)) {
  const tarball = join(output, file);
  const staging = await mkdtemp(join(output, ".strip-dev-"));
  try {
    const extracted = spawnSync("tar", ["-xzf", tarball, "-C", staging], {
      cwd: root,
    });
    if (extracted.status !== 0) {
      throw new Error(`could not extract ${file}`);
    }
    const manifestPath = join(staging, "package", "package.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    delete manifest.devDependencies;
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    await rm(tarball);
    const packed = spawnSync(
      "npm",
      [
        "pack",
        join(staging, "package"),
        "--ignore-scripts",
        "--pack-destination",
        output,
      ],
      { cwd: root, encoding: "utf8" },
    );
    if (packed.status !== 0) {
      throw new Error(`could not repack ${file}: ${packed.stderr}`);
    }
    const packedName = packed.stdout.trim().split("\n").pop();
    if (packedName !== basename(file)) {
      throw new Error(
        `repacked tarball name changed: expected ${file}, got ${packedName}`,
      );
    }
    console.log(`stripped devDependencies from ${file}`);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
