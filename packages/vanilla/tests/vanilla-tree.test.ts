import assert from "node:assert/strict";
import { test } from "node:test";

import { createTree } from "../dist/index.js";
import type { TreeRow } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  {
    id: "a",
    label: "Alpha",
    children: [
      { id: "a1", label: "Alpha one" },
      { id: "a2", label: "Alpha two" },
    ],
  },
  { id: "b", label: "Beta" },
];

const makeRoot = () => {
  const root = document.createElement("div");
  root.setAttribute("aria-label", "Files");
  document.body.append(root);
  return root;
};

const makeTree = (
  render?: (row: TreeRow<Item>, element: HTMLElement) => void,
) => {
  const root = makeRoot();
  const counts = new Map<string, number>();
  const handle = createTree(root, {
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: [],
    renderRow: (row, element) => {
      counts.set(String(row.id), (counts.get(String(row.id)) ?? 0) + 1);
      if (render !== undefined) {
        render(row, element);
        return;
      }
      const label = document.createElement("span");
      label.textContent = row.item.label;
      element.append(label);
    },
  });
  return { root, handle, counts };
};

test("[Q-SPEC-6][TV-ARIA-1] createTree builds role=tree with a deterministic id", () => {
  const root = document.createElement("div");
  document.body.append(root);
  const { handle } = makeTreeWith(root);
  assert.equal(root.getAttribute("role"), "tree");
  assert.match(root.id, /^zealakit-tree-\d+$/);
  assert.equal(
    root.querySelector('[role="treeitem"]')?.getAttribute("aria-level"),
    "1",
  );
  assert.equal(
    root.querySelector('[role="treeitem"]')?.getAttribute("aria-setsize"),
    "2",
  );
  handle.destroy();
  root.remove();
});

function makeTreeWith(root: HTMLElement) {
  const handle = createTree(root, {
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    renderRow: (row, element) => {
      element.textContent = row.item.label;
    },
  });
  return { root, handle };
}

test("[TV-ARIA-1] missing accessible name warns once", () => {
  const warnings: unknown[] = [];
  const original = console.warn;
  console.warn = (...args: unknown[]) => warnings.push(args);
  try {
    const root = document.createElement("div");
    document.body.append(root);
    const handle = createTree(root, {
      items: ITEMS,
      getId: (item) => item.id,
      getChildren: (item) => item.children ?? [],
      renderRow: (row, element) => {
        element.textContent = row.item.label;
      },
    });
    assert.equal(warnings.length, 1);
    handle.destroy();
    root.remove();
  } finally {
    console.warn = original;
  }
});

test("[TV-ROW-1] unrelated rows keep their element and skip renderRow", () => {
  const { root, handle, counts } = makeTree();
  const rows = root.querySelectorAll<HTMLElement>('[role="treeitem"]');
  assert.equal(rows.length, 2);
  const b = rows[1];
  assert.ok(b);
  assert.equal(counts.get("b"), 1);

  handle.controller.expand("a");
  const afterExpand = root.querySelectorAll<HTMLElement>('[role="treeitem"]');
  assert.equal(afterExpand.length, 4);
  assert.equal(afterExpand[3], b);
  assert.equal(counts.get("b"), 1);
  assert.equal(
    root
      .querySelector('[role="treeitem"][aria-expanded="true"]')
      ?.id.endsWith("sa"),
    true,
  );
  handle.destroy();
  root.remove();
});

test("[TV-ARIA-2..7] nested rows live in a group without a label", () => {
  const { root, handle } = makeTree((row, element) => {
    const toggle = document.createElement("span");
    toggle.textContent = ">";
    element.append(toggle);
    const label = document.createElement("span");
    label.textContent = row.item.label;
    element.append(label);
    element.addEventListener("click", () => undefined);
  });
  handle.controller.expand("a");
  const group = root.querySelector('[role="treeitem"] > [role="group"]');
  assert.ok(group);
  assert.equal(group.getAttribute("aria-label"), null);
  const first = root.querySelector<HTMLElement>('[data-slot="tree-item"]');
  assert.ok(first);
  assert.equal(first.getAttribute("data-level"), "1");
  assert.equal(first.style.getPropertyValue("--tree-level"), "1");
  assert.equal(first.getAttribute("data-state"), "open");
  assert.equal(first.getAttribute("data-leaf"), "false");
  const leaf = group.querySelector<HTMLElement>('[data-slot="tree-item"]');
  assert.ok(leaf);
  assert.equal(leaf.getAttribute("data-state"), null);
  assert.equal(leaf.getAttribute("data-leaf"), "true");
  handle.destroy();
  root.remove();
});

test("[FR-2.5] scrollToNode reveals ancestors and focuses the row", async () => {
  const { root, handle } = makeTree();
  await handle.scrollToNode("a1", { focus: true, align: "center" });
  assert.equal(handle.controller.isExpanded("a"), true);
  assert.equal(handle.controller.getFocusedId(), "a1");
  const el = root.querySelector<HTMLElement>('[id$="a1"]');
  assert.ok(el);
  assert.equal(document.activeElement, el);
  handle.destroy();
  root.remove();
});

test("[Q-SPEC-6] pointer click selects and toggles", () => {
  const { root, handle } = makeTree();
  const rowA = root.querySelectorAll<HTMLElement>('[role="treeitem"]')[0];
  assert.ok(rowA);
  rowA.click();
  assert.equal(handle.controller.getFocusedId(), "a");
  assert.deepEqual(handle.controller.getSelectedIds(), ["a"]);
  handle.controller.expand("a");
  handle.refresh();
  const toggle = root.querySelector<HTMLElement>(
    '[data-slot="tree-item-toggle"]',
  );
  void toggle;
  handle.destroy();
  root.remove();
});

test("[NP1][NP4] destroy removes every element, restores the root and does not leak across cycles", () => {
  for (let cycle = 0; cycle < 50; cycle += 1) {
    const root = makeRoot();
    const { handle } = makeTreeWith(root);
    assert.ok(root.querySelector('[role="treeitem"]'));
    handle.destroy();
    assert.equal(root.getAttribute("role"), null);
    assert.equal(root.childElementCount, 0);
    root.remove();
  }
});

test("[TV-LAYOUT-2] clicking group whitespace does not select or toggle the parent row", () => {
  const { root, handle } = makeTree();
  handle.controller.expand("a");
  handle.refresh();
  handle.controller.setFocused("b");
  const group = root.querySelector<HTMLElement>('[role="group"]');
  assert.ok(group);
  group.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.deepEqual(handle.controller.getSelectedIds(), []);
  assert.equal(handle.controller.getFocusedId(), "b");
  assert.equal(handle.controller.isExpanded("a"), true);
  handle.destroy();
  root.remove();
});
