// Registers happy-dom before Vue's runtime-dom module is evaluated.
import "../../packages/vue/tests/setup.ts";

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSSRApp,
  h,
  nextTick,
} from "../../packages/vue/node_modules/vue/index.mjs";
import { renderToString } from "../../packages/vue/node_modules/@vue/server-renderer/index.js";
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "../../packages/vue/dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

type Row = {
  readonly id: string;
  readonly item: Item;
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

const renderRow = (row: Row) =>
  h(
    TreeItem,
    { row, key: row.id },
    {
      default: () => [
        h(TreeItemToggle),
        h(TreeItemLabel, null, { default: () => row.item.label }),
      ],
    },
  );

const treeElement = (expanded: readonly string[]) =>
  h(
    Tree,
    {
      items: ITEMS,
      getId: (item: Item) => item.id,
      getTextValue: (item: Item) => item.label,
      getChildren: (item: Item) => item.children ?? [],
      defaultExpanded: expanded,
      "aria-label": "Files",
    },
    {
      default: () => [
        h(TreeItems, null, {
          default: ({ row }: { row: Row }) => renderRow(row),
        }),
      ],
    },
  );

const snapshot = (container: ParentNode) => {
  const rows = [
    ...container.querySelectorAll<HTMLElement>('[role="treeitem"]'),
  ].map((row) => ({
    id: row.id,
    level: row.getAttribute("aria-level"),
    expanded: row.getAttribute("aria-expanded"),
    selected: row.getAttribute("aria-selected"),
    checked: row.getAttribute("aria-checked"),
    labelledby: row.getAttribute("aria-labelledby"),
  }));
  return {
    treeId: container.querySelector<HTMLElement>('[role="tree"]')?.id ?? null,
    multiselectable: container
      .querySelector('[role="tree"]')
      ?.getAttribute("aria-multiselectable"),
    rows,
  };
};

test("[TV-ADP-1][NQ11] server render and hydration keep identical ids and ARIA", async () => {
  const html = await renderToString(
    createSSRApp({ render: () => treeElement(["a"]) }),
  );
  assert.match(html, /role="tree"/);
  assert.match(html, /aria-level="1"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="group"/);

  const server = document.createElement("div");
  server.innerHTML = html;
  const serverSnapshot = snapshot(server);

  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);

  const warnings: unknown[][] = [];
  const errors: unknown[][] = [];
  const originalWarn = console.warn;
  const originalError = console.error;
  console.warn = (...args: unknown[]) => warnings.push(args);
  console.error = (...args: unknown[]) => errors.push(args);
  const app = createSSRApp({ render: () => treeElement(["a"]) });
  try {
    app.mount(container);
    await nextTick();
  } finally {
    console.warn = originalWarn;
    console.error = originalError;
  }

  assert.deepEqual(warnings, []);
  assert.deepEqual(errors, []);
  assert.deepEqual(snapshot(container), serverSnapshot);
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 3);

  app.unmount();
  container.remove();
});
