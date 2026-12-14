/**
 * Manual npm publish for TreeView packages.
 *
 *   pnpm npm:publish:check
 *   pnpm npm:publish:core | npm:publish:react | npm:publish:vue | npm:publish:svelte | npm:publish:vanilla
 *   pnpm npm:publish:all
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

type FrameworkId = "core" | "react" | "vue" | "svelte" | "vanilla";
type Command = "check" | FrameworkId | "all";

type PackageJson = {
  name?: string;
  version?: string;
  private?: boolean;
  files?: string[];
  exports?: unknown;
  publishConfig?: {
    access?: string;
  };
  scripts?: Record<string, string>;
};

type PackageConfig = {
  id: FrameworkId;
  label: string;
  dirName: string;
  expectedName: string;
  packageDir: string;
  packageJsonPath: string;
  manifest: PackageJson;
};

const FRAMEWORKS: Array<{
  id: FrameworkId;
  label: string;
  dirName: string;
  expectedName: string;
}> = [
  {
    id: "core",
    label: "Core",
    dirName: "core",
    expectedName: "@zealakit/treeview",
  },
  {
    id: "react",
    label: "React",
    dirName: "react",
    expectedName: "@zealakit/treeview-react",
  },
  {
    id: "vue",
    label: "Vue",
    dirName: "vue",
    expectedName: "@zealakit/treeview-vue",
  },
  {
    id: "svelte",
    label: "Svelte",
    dirName: "svelte",
    expectedName: "@zealakit/treeview-svelte",
  },
  {
    id: "vanilla",
    label: "Vanilla",
    dirName: "vanilla",
    expectedName: "@zealakit/treeview-vanilla",
  },
];

const VERSION_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function printHelp(): void {
  console.log(`Usage:
  pnpm npm:publish:check
  pnpm npm:publish:core
  pnpm npm:publish:react
  pnpm npm:publish:vue
  pnpm npm:publish:svelte
  pnpm npm:publish:vanilla
  pnpm npm:publish:all

Or:
  node --strip-types scripts/npm-publish.ts <check|core|react|vue|svelte|vanilla|all>

check    Run pre-publish validation for all packages (no publish)
core     Validate, build, and publish @zealakit/treeview
react    Validate, build, and publish @zealakit/treeview-react
vue      Validate, build, and publish @zealakit/treeview-vue
svelte   Validate, build, and publish @zealakit/treeview-svelte
vanilla  Validate, build, and publish @zealakit/treeview-vanilla
all      Publish core → react → vue → svelte → vanilla sequentially (stops on first failure)
`);
}

function fail(message: string): never {
  throw new Error(message);
}

type ParsedArgs = {
  readonly command: Command;
  readonly tag?: string;
};

function parseCommand(argv: string[]): ParsedArgs {
  let command: string | undefined;
  let tag: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--") {
      continue;
    }
    if (arg === "--tag") {
      tag = argv[i + 1];
      if (!tag || tag.startsWith("-") || /\s/.test(tag)) {
        fail("Missing or invalid value for --tag.");
      }
      i += 1;
      continue;
    }
    if (arg.startsWith("--tag=")) {
      tag = arg.slice("--tag=".length);
      if (!tag || tag.startsWith("-") || /\s/.test(tag)) {
        fail("Missing or invalid value for --tag=.");
      }
      continue;
    }
    if (!command) {
      command = arg;
      continue;
    }
    fail(`Unexpected argument "${arg}".`);
  }

  if (
    command === "check" ||
    command === "core" ||
    command === "react" ||
    command === "vue" ||
    command === "svelte" ||
    command === "vanilla" ||
    command === "all"
  ) {
    return tag !== undefined ? { command, tag } : { command };
  }
  printHelp();
  fail(
    command
      ? `Unknown command "${command}".`
      : "Missing command. Pass check, core, react, vue, svelte, vanilla, or all.",
  );
}

function readJson(filePath: string): PackageJson {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as PackageJson;
  } catch (error) {
    fail(
      `Failed to read ${filePath}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

function getPackageConfig(id: FrameworkId): PackageConfig {
  const meta = FRAMEWORKS.find((item) => item.id === id);
  if (!meta) {
    fail(`Unknown package id "${id}".`);
  }

  const packageDir = path.join(PROJECT_ROOT, "packages", meta.dirName);
  const packageJsonPath = path.join(packageDir, "package.json");

  if (!fs.existsSync(packageDir)) {
    fail(`Package directory not found: ${packageDir}`);
  }
  if (!fs.existsSync(packageJsonPath)) {
    fail(`package.json not found: ${packageJsonPath}`);
  }

  return {
    ...meta,
    packageDir,
    packageJsonPath,
    manifest: readJson(packageJsonPath),
  };
}

function validatePackage(pkg: PackageConfig): void {
  const { manifest, expectedName, label, packageJsonPath } = pkg;

  if (manifest.private === true) {
    fail(`${label} package is marked private and cannot be published.`);
  }

  if (manifest.name !== expectedName) {
    fail(
      `${label} package name mismatch in ${packageJsonPath}: expected "${expectedName}", found "${manifest.name ?? "(missing)"}".`,
    );
  }

  if (!manifest.version || !VERSION_RE.test(manifest.version)) {
    fail(
      `${label} package has an invalid version: "${manifest.version ?? "(missing)"}".`,
    );
  }

  if (!manifest.files || manifest.files.length === 0) {
    fail(`${label} package is missing a non-empty "files" field.`);
  }

  if (!manifest.exports) {
    fail(`${label} package is missing "exports".`);
  }

  if (manifest.publishConfig?.access !== "public") {
    fail(
      `${label} package must set publishConfig.access to "public" (found "${manifest.publishConfig?.access ?? "(missing)"}").`,
    );
  }

  const scripts = manifest.scripts ?? {};
  for (const scriptName of ["build", "test", "typecheck"] as const) {
    if (!scripts[scriptName]) {
      fail(`${label} package is missing script "${scriptName}".`);
    }
  }
}

function runCaptured(
  command: string,
  args: string[],
  cwd: string,
): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    shell: false,
  });

  if (result.error) {
    fail(`Failed to run ${command} ${args.join(" ")}: ${result.error.message}`);
  }

  return {
    status: result.status,
    stdout: (result.stdout ?? "").trim(),
    stderr: (result.stderr ?? "").trim(),
  };
}

function runInherited(command: string, args: string[], cwd: string): void {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    fail(`Failed to run ${command} ${args.join(" ")}: ${result.error.message}`);
  }

  if (result.status !== 0) {
    fail(`Command failed (${result.status}): ${command} ${args.join(" ")}`);
  }
}

function checkNpmAuthentication(): string {
  const result = runCaptured("npm", ["whoami"], PROJECT_ROOT);
  if (result.status !== 0 || !result.stdout) {
    const detail = result.stderr || result.stdout || "unknown error";
    fail(
      `npm is not authenticated. Run \`npm login\` first.\nDetails: ${detail}`,
    );
  }
  return result.stdout;
}

function isNpmNotFound(stderr: string, stdout: string): boolean {
  const text = `${stderr}\n${stdout}`;
  return (
    /\bE404\b/.test(text) ||
    /404 Not Found/i.test(text) ||
    /code E404/i.test(text) ||
    /version not found/i.test(text)
  );
}

function checkVersionAvailability(pkg: PackageConfig): void {
  const name = pkg.manifest.name as string;
  const version = pkg.manifest.version as string;
  const result = runCaptured(
    "npm",
    ["view", `${name}@${version}`, "version"],
    PROJECT_ROOT,
  );

  if (result.status === 0) {
    if (result.stdout === "") {
      // npm v10+ exits 0 with empty stdout when the package exists but this version does not.
      return;
    }
    fail(
      `${name}@${version} already exists on npm. Bump the version in ${pkg.packageJsonPath} before publishing.`,
    );
  }

  if (isNpmNotFound(result.stderr, result.stdout)) {
    return;
  }

  const detail = result.stderr || result.stdout || `exit ${result.status}`;
  fail(
    `Could not verify whether ${name}@${version} exists on npm.\nDetails: ${detail}`,
  );
}

function collectExportTargets(value: unknown, out: Set<string>): void {
  if (typeof value === "string") {
    if (value.startsWith("./")) {
      out.add(value.slice(2));
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const entry of Object.values(value as Record<string, unknown>)) {
      collectExportTargets(entry, out);
    }
  }
}

function assertBuiltEntryPoints(pkg: PackageConfig): void {
  const required = new Set<string>(["dist/index.js", "dist/index.d.ts"]);
  collectExportTargets(pkg.manifest.exports, required);
  for (const relativePath of required) {
    const absolutePath = path.join(pkg.packageDir, relativePath);
    if (!fs.existsSync(absolutePath)) {
      fail(`${pkg.label} build is missing required entry "${relativePath}".`);
    }
  }
}

function buildPackage(pkg: PackageConfig): void {
  runInherited("pnpm", ["run", "build"], pkg.packageDir);
  assertBuiltEntryPoints(pkg);
}

function runPackageChecks(pkg: PackageConfig): void {
  runInherited("pnpm", ["run", "typecheck"], pkg.packageDir);
  runInherited("pnpm", ["run", "test"], pkg.packageDir);
}

function previewPackage(pkg: PackageConfig): void {
  const { cleanup } = packStrippedTarball(pkg);
  cleanup();
}

function publishTagFor(version: string): "beta" | "next" | "latest" {
  if (!version.includes("-")) return "latest";
  return /-beta(?:\.|$)/.test(version) ? "beta" : "next";
}

function packStrippedTarball(pkg: PackageConfig): {
  tarballPath: string;
  cleanup: () => void;
} {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "treeview-publish-"));
  const cleanup = () => fs.rmSync(tmpDir, { recursive: true, force: true });
  try {
    runInherited(
      "pnpm",
      ["pack", "--pack-destination", tmpDir],
      pkg.packageDir,
    );
    const tgz = fs.readdirSync(tmpDir).find((f) => f.endsWith(".tgz"));
    if (!tgz) {
      fail(`pnpm pack produced no .tgz in ${tmpDir}`);
    }
    const tarballPath = path.join(tmpDir, tgz);
    const staging = path.join(tmpDir, "staging");
    fs.mkdirSync(staging, { recursive: true });
    runInherited("tar", ["-xzf", tarballPath, "-C", staging], PROJECT_ROOT);

    const manifestPath = path.join(staging, "package", "package.json");
    const manifest = JSON.parse(
      fs.readFileSync(manifestPath, "utf8"),
    ) as Record<string, unknown>;
    delete manifest.devDependencies;
    for (const section of [
      "dependencies",
      "peerDependencies",
      "optionalDependencies",
    ] as const) {
      const deps = manifest[section] as Record<string, string> | undefined;
      for (const [dep, range] of Object.entries(deps ?? {})) {
        if (/^(workspace|link|file):/.test(range)) {
          fail(
            `${pkg.manifest.name}: ${section}.${dep} has unresolved protocol "${range}" in packed manifest.`,
          );
        }
      }
    }
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    fs.rmSync(tarballPath);

    runInherited(
      "npm",
      [
        "pack",
        path.join(staging, "package"),
        "--ignore-scripts",
        "--pack-destination",
        tmpDir,
      ],
      PROJECT_ROOT,
    );
    const repacked = fs.readdirSync(tmpDir).find((f) => f.endsWith(".tgz"));
    if (!repacked) {
      fail(`npm pack produced no repacked .tgz in ${tmpDir}`);
    }
    const repackedPath = path.join(tmpDir, repacked);
    inspectTarball(pkg, repackedPath);
    return { tarballPath: repackedPath, cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}

function inspectTarball(pkg: PackageConfig, tarball: string): void {
  const listing = runCaptured("tar", ["-tzf", tarball], PROJECT_ROOT);
  if (listing.status !== 0) {
    fail(
      `Could not list ${path.basename(tarball)}.\nDetails: ${
        listing.stderr || listing.stdout || `exit ${listing.status}`
      }`,
    );
  }
  const entries = listing.stdout
    .split("\n")
    .map((entry) => entry.trim().replace(/\/$/, ""))
    .filter(Boolean);
  for (const entry of entries) {
    if (
      /(?:^|\/)(?:node_modules|\.env(?:\..*)?|.*\.pem|.*\.key|src|tests)(?:\/|$)/.test(
        entry,
      )
    ) {
      fail(`${pkg.label} tarball contains forbidden entry "${entry}".`);
    }
  }
  if (!entries.includes("package/package.json")) {
    fail(`${pkg.label} tarball is missing package/package.json.`);
  }
  if (!entries.some((entry) => entry.startsWith("package/dist/"))) {
    fail(`${pkg.label} tarball is missing package/dist/ files.`);
  }
}

function assertVersionLockstep(configs: PackageConfig[]): void {
  const versions = new Set(configs.map((pkg) => pkg.manifest.version));
  if (versions.size > 1) {
    const summary = configs
      .map((pkg) => `${pkg.manifest.name}@${pkg.manifest.version}`)
      .join(", ");
    fail(`Package versions must be in lockstep: ${summary}`);
  }
}

function publishTarball(
  pkg: PackageConfig,
  tarballPath: string,
  explicitTag?: string,
): void {
  const version = pkg.manifest.version as string;
  const tag = explicitTag ?? publishTagFor(version);
  runInherited(
    "npm",
    ["publish", tarballPath, "--access", "public", "--tag", tag],
    PROJECT_ROOT,
  );
}

function publishPackage(pkg: PackageConfig, explicitTag?: string): void {
  const { tarballPath, cleanup } = packStrippedTarball(pkg);
  try {
    publishTarball(pkg, tarballPath, explicitTag);
  } finally {
    cleanup();
  }
}

function logStep(current: number, total: number, message: string): void {
  console.log(`\n[${current}/${total}] ${message}`);
}

function preparePackage(
  pkg: PackageConfig,
  options: { publish: boolean; tag?: string; checkRegistry?: boolean },
): void {
  const total = options.publish ? 4 : 3;
  const name = pkg.manifest.name as string;
  const version = pkg.manifest.version as string;

  console.log(`\n=== ${pkg.label}: ${name}@${version} ===`);

  logStep(1, total, `Validating ${pkg.label} package`);
  validatePackage(pkg);
  if (options.checkRegistry !== false) {
    checkVersionAvailability(pkg);
  }

  logStep(2, total, `Building ${pkg.label} package`);
  buildPackage(pkg);
  runPackageChecks(pkg);

  logStep(3, total, `Checking ${pkg.label} package contents`);
  previewPackage(pkg);

  if (!options.publish) {
    console.log(`\n${pkg.label} package checks passed (not published).`);
    return;
  }

  logStep(4, total, `Publishing ${pkg.label} package`);
  publishPackage(pkg, options.tag);
  console.log(`\n${pkg.label} package published successfully.`);
}

function main(): void {
  const { command, tag } = parseCommand(process.argv.slice(2));
  process.chdir(PROJECT_ROOT);

  console.log(`repository: ${PROJECT_ROOT}`);

  if (command === "check") {
    const configs = FRAMEWORKS.map((framework) =>
      getPackageConfig(framework.id),
    );
    assertVersionLockstep(configs);
    for (const pkg of configs) {
      preparePackage(pkg, {
        publish: false,
        checkRegistry: false,
      });
    }
    console.log("\nAll package checks passed. Nothing was published.");
    return;
  }

  const npmUser = checkNpmAuthentication();
  console.log(`npm user: ${npmUser}`);

  if (command === "all") {
    const configs = FRAMEWORKS.map((framework) =>
      getPackageConfig(framework.id),
    );
    assertVersionLockstep(configs);
    const prepared: Array<{
      pkg: PackageConfig;
      tarballPath: string;
      cleanup: () => void;
    }> = [];
    try {
      // Phase 1: validate, check registry, build, test, and pack all packages before publishing any.
      for (const pkg of configs) {
        const name = pkg.manifest.name as string;
        const version = pkg.manifest.version as string;
        console.log(`\n=== [Prepare] ${pkg.label}: ${name}@${version} ===`);
        validatePackage(pkg);
        checkVersionAvailability(pkg);
        buildPackage(pkg);
        runPackageChecks(pkg);
        const packed = packStrippedTarball(pkg);
        prepared.push({ pkg, ...packed });
      }

      // Phase 2: publish all verified tarballs sequentially.
      const published: string[] = [];
      for (const { pkg, tarballPath } of prepared) {
        try {
          console.log(
            `\n=== [Publish] ${pkg.label}: ${pkg.manifest.name}@${pkg.manifest.version} ===`,
          );
          publishTarball(pkg, tarballPath, tag);
          published.push(`${pkg.manifest.name}@${pkg.manifest.version}`);
        } catch (error) {
          console.error("\n=== Publish summary ===");
          console.error(
            `Published: ${
              published.length > 0 ? published.join(", ") : "(none)"
            }`,
          );
          console.error(`Failed: ${pkg.manifest.name}@${pkg.manifest.version}`);
          console.error(
            "Note: npm publishing is not atomic. Successful packages above remain published.",
          );
          throw error;
        }
      }

      console.log("\n=== Publish summary ===");
      console.log(`Published: ${published.join(", ")}`);
      console.log("All packages published successfully.");
    } finally {
      for (const item of prepared) {
        item.cleanup();
      }
    }
    return;
  }

  preparePackage(getPackageConfig(command), {
    publish: true,
    ...(tag !== undefined ? { tag } : {}),
  });
}

try {
  main();
} catch (error) {
  console.error(
    `\nError: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}
