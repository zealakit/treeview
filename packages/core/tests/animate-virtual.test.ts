import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attachTreeInteractions,
  attachVirtualTreeFocus,
  createSizeIndex,
  createTreeController,
} from "../dist/index.js";
import type { TreeKey } from "../dist/index.js";

type Item = { readonly id: TreeKey; readonly label: string };

test("[TV-VIRT-1] SizeIndex offsets, sizes and ranges are exact for 10,000 rows", () => {
  const started = performance.now();
  const index = createSizeIndex(10_000, 32);
  assert.equal(index.count, 10_000);
  assert.equal(index.getTotalSize(), 320_000);
  assert.equal(index.getOffset(1), 32);
  assert.equal(index.setSize(2, 64), true);
  assert.equal(index.getSize(2), 64);
  assert.equal(index.getOffset(3), 128);
  assert.equal(index.findIndexAtOffset(0), 0);
  assert.equal(index.findIndexAtOffset(31), 0);
  assert.equal(index.findIndexAtOffset(32), 1);
  assert.equal(index.findIndexAtOffset(128), 3);
  const range = index.getVisibleRange(96, 64, 0);
  assert.equal(range.start, 2);
  assert.equal(range.offsetTop, 64);
  assert.ok(range.end >= 4);
  index.resize(5);
  assert.equal(index.count, 5);
  assert.equal(index.getTotalSize(), 192);
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 16, `SizeIndex operations took ${elapsed}ms`);
});

test("[TV-VIRT-2] virtual focus keeps DOM focus and sets aria-activedescendant", async () => {
  const items: Item[] = Array.from({ length: 10_000 }, (_, at) => ({
    id: `n${at}`,
    label: `Node ${at}`,
  }));
  const controller = createTreeController<Item>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: () => [],
  });
  const tree = document.createElement("div");
  tree.setAttribute("role", "tree");
  document.body.append(tree);
  const rendered: number[] = [];
  let activeId: TreeKey | null = null;
  const handle = attachVirtualTreeFocus(tree, {
    controller,
    getRowId: (id) => `row-${String(id)}`,
    ensureRendered: (index) => {
      rendered.push(index);
    },
    onActiveChange: (id) => {
      activeId = id;
    },
  });
  tree.focus();
  assert.equal(document.activeElement, tree);

  tree.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
  );
  assert.equal(controller.getFocusedId(), "n0");
  assert.equal(tree.getAttribute("aria-activedescendant"), "row-n0");

  tree.dispatchEvent(
    new KeyboardEvent("keydown", { key: "End", bubbles: true }),
  );
  assert.equal(controller.getFocusedId(), "n9999");
  assert.equal(tree.getAttribute("aria-activedescendant"), "row-n9999");
  assert.equal(rendered.includes(9999), true);
  assert.equal(activeId, "n9999");
  handle.destroy();
  tree.remove();
});

test("[TV-VIRT-3] attachTreeInteractions delegates to virtual focus when virtualize is enabled", () => {
  const items: Item[] = Array.from({ length: 100 }, (_, at) => ({
    id: `n${at}`,
    label: `Node ${at}`,
  }));
  const controller = createTreeController<Item>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: () => [],
    virtualize: { estimateRowHeight: 32 },
  });
  const tree = document.createElement("div");
  tree.id = "virt-tree";
  tree.setAttribute("role", "tree");
  Object.defineProperty(tree, "clientHeight", {
    value: 96,
    configurable: true,
  });
  document.body.append(tree);

  const handle = attachTreeInteractions(tree, {
    controller,
    getRowElement: () => null,
    resolveId: () => null,
  });
  handle.sync();
  assert.equal(tree.tabIndex, 0);

  tree.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
  );
  assert.equal(controller.getFocusedId(), "n0");
  assert.equal(tree.getAttribute("aria-activedescendant"), "virt-tree-n-sn0");

  tree.dispatchEvent(
    new KeyboardEvent("keydown", { key: "End", bubbles: true }),
  );
  assert.equal(controller.getFocusedId(), "n99");
  assert.equal(tree.getAttribute("aria-activedescendant"), "virt-tree-n-sn99");
  assert.ok(tree.scrollTop > 0);

  handle.destroy();
  tree.remove();
});
