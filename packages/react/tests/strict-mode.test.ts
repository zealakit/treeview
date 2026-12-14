import assert from "node:assert/strict";
import { test } from "node:test";
import { StrictMode, act, createElement } from "react";
import { createRoot } from "react-dom/client";
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "../dist/index.js";
import type { TreeRow } from "../dist/index.js";

type LazyItem = {
  readonly id: string;
  readonly label: string;
  readonly hasChildren?: boolean;
};

test("hardening P0.1: React StrictMode double-mount preserves lazy loader and subscriptions", async () => {
  const items: readonly LazyItem[] = [
    { id: "folder", label: "Folder", hasChildren: true },
  ];
  let loadCalls = 0;

  const renderRow = (row: TreeRow<LazyItem>) =>
    createElement(
      TreeItem,
      { key: String(row.id), row },
      createElement(TreeItemToggle, null),
      createElement(TreeItemLabel, null, row.item.label),
    );

  const treeNode = createElement(
    Tree<LazyItem>,
    {
      items,
      getId: (item: LazyItem) => item.id,
      getTextValue: (item: LazyItem) => item.label,
      getChildren: (item: LazyItem) => (item.hasChildren ? null : []),
      hasChildren: (item: LazyItem) => item.hasChildren === true,
      loadChildren: async (id) => {
        loadCalls += 1;
        await Promise.resolve();
        return [{ id: `${String(id)}-child`, label: "Loaded Child" }];
      },
      renderRow,
      "aria-label": "Lazy tree",
    },
    // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
    createElement(TreeItems<LazyItem>, { children: renderRow }),
  );

  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);

  await act(async () => {
    root.render(createElement(StrictMode, null, treeNode));
  });

  const toggle = host.querySelector<HTMLElement>(
    '[data-slot="tree-item-toggle"]',
  );
  assert.ok(toggle, "expected toggle button");

  await act(async () => {
    toggle.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

  assert.equal(loadCalls, 1);
  assert.ok(
    host.textContent?.includes("Loaded Child"),
    `expected loaded child in DOM, got: ${host.textContent}`,
  );

  await act(async () => {
    root.unmount();
  });
  host.remove();
});
