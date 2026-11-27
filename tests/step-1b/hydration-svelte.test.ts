import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * `[NQ11]` Svelte server render: deterministic ids and ARIA, and zero browser
 * globals touched during SSR. The render runs in a child process because the
 * built package ships raw `.svelte` sources that need the server-compiling
 * loader, and because this test must prove an import with **no DOM** works.
 */

const packageRoot = fileURLToPath(
  new URL("../../packages/svelte", import.meta.url),
);
const loader = pathToFileURL(join(packageRoot, "tests", "ssr-loader.ts")).href;
const fixture = pathToFileURL(
  join(packageRoot, "tests", "fixtures", "hydration-page.svelte"),
).href;

type RenderReport = {
  readonly first: string;
  readonly second: string;
  readonly before: { readonly window: boolean; readonly document: boolean };
  readonly after: { readonly window: boolean; readonly document: boolean };
};

function serverRender(): RenderReport {
  const script = `
    const inspect = () => ({
      window: "window" in globalThis,
      document: "document" in globalThis,
    });
    const before = inspect();
    const { render } = await import("svelte/server");
    const page = (await import(${JSON.stringify(fixture)})).default;
    const first = render(page, { props: {} }).body;
    const second = render(page, { props: {} }).body;
    process.stdout.write(JSON.stringify({ first, second, before, after: inspect() }));
  `;
  return JSON.parse(
    execFileSync(
      process.execPath,
      ["--import", loader, "--input-type=module", "--eval", script],
      { cwd: packageRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    ),
  ) as RenderReport;
}

test("[NQ11] Svelte: server markup has deterministic ids/ARIA and no browser globals", () => {
  assert.equal(
    typeof globalThis.window,
    "undefined",
    "the test runner itself has no window",
  );
  assert.equal(
    typeof globalThis.document,
    "undefined",
    "the test runner itself has no document",
  );

  const report = serverRender();

  assert.deepEqual(report.before, { window: false, document: false });
  assert.deepEqual(report.after, { window: false, document: false });
  assert.equal(
    report.first,
    report.second,
    "rendering the same tree twice yields identical markup",
  );

  const html = report.first;
  assert.match(html, /data-slot="tree"/);
  assert.match(html, /role="tree"/);
  assert.match(html, /role="treeitem"/);
  assert.match(html, /role="group"/);
  assert.match(html, /aria-level="1"/);
  assert.match(html, /aria-posinset="1"/);
  assert.match(html, /aria-setsize="2"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-labelledby="[^"]+-l-sa"/);
  assert.equal(
    (html.match(/aria-expanded=/g) ?? []).length,
    1,
    "only the expanded parent carries aria-expanded",
  );
  assert.doesNotMatch(html, /undefined/);

  const treeId = /id="(zealakit-tree-[^"]+)"/.exec(html)?.[1];
  assert.ok(treeId, "the tree root has a deterministic id");
  assert.ok(
    html.includes(`id="${treeId}-n-sa"`),
    "row ids derive from the tree id",
  );
  assert.ok(html.includes(`id="${treeId}-n-sa1"`), "child row ids are stable");
  assert.ok(html.includes(`id="${treeId}-l-sa1"`), "label ids are stable");
});
