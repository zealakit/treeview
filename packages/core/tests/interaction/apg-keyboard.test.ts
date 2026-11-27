import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attachTreeInteractions,
  createTreeController,
} from "../../dist/index.js";
import type { TreeKey } from "../../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
  readonly lazy?: boolean;
};

const LEAF = (id: string, label = id.toUpperCase()): Item => ({ id, label });

const ITEMS: readonly Item[] = [
  {
    id: "a",
    label: "A",
    children: [LEAF("a1"), LEAF("a2"), LEAF("a3")],
  },
  { id: "b", label: "B", children: [LEAF("b1")] },
];

const make = (overrides: Record<string, unknown> = {}) =>
  createTreeController<Item>({
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
    defaultExpanded: ["a"],
    ...overrides,
  });

test("[APG-tree-1] ArrowDown/ArrowUp move focus without wrapping", () => {
  const controller = make({ defaultExpanded: ["a", "b"] });
  controller.setFocused("a");
  assert.equal(controller.handleKey("ArrowDown"), true);
  assert.equal(controller.getFocusedId(), "a1");
  assert.equal(controller.handleKey("ArrowUp"), true);
  assert.equal(controller.getFocusedId(), "a");
  controller.setFocused("b1");
  assert.equal(controller.handleKey("ArrowDown"), false);
  controller.setFocused("a");
  assert.equal(controller.handleKey("ArrowUp"), false);
});

test("[APG-tree-2][APG-tree-3] ArrowRight/ArrowLeft expand, enter and collapse", () => {
  const controller = make({ defaultExpanded: [] });
  controller.setFocused("a");
  assert.equal(controller.handleKey("ArrowRight"), true);
  assert.equal(controller.isExpanded("a"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowRight"), true);
  assert.equal(controller.getFocusedId(), "a1");
  assert.equal(controller.handleKey("ArrowLeft"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowLeft"), true);
  assert.equal(controller.isExpanded("a"), false);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowLeft"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowRight"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.isExpanded("a"), true);
});

test("[APG-tree-4] Home and End jump to the first and last visible row", () => {
  const controller = make({ defaultExpanded: ["a", "b"] });
  controller.setFocused("a1");
  assert.equal(controller.handleKey("End"), true);
  assert.equal(controller.getFocusedId(), "b1");
  assert.equal(controller.handleKey("Home"), true);
  assert.equal(controller.getFocusedId(), "a");
});

test("[APG-tree-5] Enter calls onAction, otherwise selects", () => {
  const actions: TreeKey[] = [];
  const controller = make({ onAction: (id: TreeKey) => actions.push(id) });
  controller.setFocused("a1");
  assert.equal(controller.handleKey("Enter"), true);
  assert.deepEqual(actions, ["a1"]);

  const selecting = make();
  selecting.setFocused("a2");
  assert.equal(selecting.handleKey("Enter"), true);
  assert.deepEqual(selecting.getSelectedIds(), ["a2"]);
});

test("[APG-tree-6] star expands siblings", () => {
  const controller = make();
  controller.setFocused("a1");
  assert.equal(controller.handleKey("*"), true);
});

test("[APG-tree-8] Space toggles checks when checkable, otherwise selection", () => {
  const checkable = make({ checkable: true });
  checkable.setFocused("a1");
  assert.equal(checkable.handleKey(" "), true);
  assert.equal(checkable.getCheckState("a1"), "checked");

  const multiple = make({ selectionMode: "multiple" });
  multiple.setFocused("a1");
  assert.equal(multiple.handleKey(" "), true);
  assert.deepEqual(multiple.getSelectedIds(), ["a1"]);
  assert.equal(multiple.handleKey(" "), true);
  assert.deepEqual(multiple.getSelectedIds(), []);

  const single = make();
  single.setFocused("a1");
  assert.equal(single.handleKey(" "), true);
  assert.deepEqual(single.getSelectedIds(), ["a1"]);
});

test("[APG-tree-9..12] shift selection, range and select-all", () => {
  const controller = make({ selectionMode: "multiple" });
  controller.select("a1", "replace");
  controller.setFocused("a1");
  assert.equal(controller.handleKey("ArrowDown", { shift: true }), true);
  assert.equal(controller.getFocusedId(), "a2");
  assert.deepEqual(controller.getSelectedIds(), ["a1", "a2"]);

  controller.select("a1", "replace");
  controller.setFocused("a2");
  assert.equal(controller.handleKey(" ", { shift: true }), true);
  assert.deepEqual(controller.getSelectedIds(), ["a1", "a2"]);

  controller.setFocused("a3");
  assert.equal(controller.handleKey("a", { ctrl: true }), true);
  assert.deepEqual(controller.getSelectedIds(), [
    "a",
    "a1",
    "a2",
    "a3",
    "b",
    "b1",
  ]);

  const ranged = make({ selectionMode: "multiple" });
  ranged.select("a2", "replace");
  ranged.setFocused("a3");
  assert.equal(ranged.handleKey("End", { ctrl: true, shift: true }), true);
  assert.equal(ranged.getSelectedIds().includes("b"), true);
});

test("[TV-KEY-5] RTL swaps ArrowLeft/ArrowRight", () => {
  const rtl = make({ dir: "rtl", defaultExpanded: [] });
  rtl.setFocused("a");
  assert.equal(rtl.handleKey("ArrowLeft"), true);
  assert.equal(rtl.isExpanded("a"), true);
  assert.equal(rtl.handleKey("ArrowLeft"), true);
  assert.equal(rtl.getFocusedId(), "a1");
});

test("[TV-KEY-6][E2][E31] IME composition blocks keys", () => {
  const controller = make();
  controller.setFocused("a");
  assert.equal(controller.handleKey("ArrowDown", { isComposing: true }), false);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowDown", { keyCode: 229 }), false);
  assert.equal(controller.getFocusedId(), "a");
});

test("[TV-KEY-7][X29] Ctrl+S and F8 are never consumed", () => {
  const controller = make();
  controller.setFocused("a");
  assert.equal(controller.handleKey("s", { ctrl: true }), false);
  assert.equal(controller.handleKey("F8"), false);
  assert.equal(controller.handleKey("ArrowDown", { ctrl: true }), false);
});

test("[TV-KEY-1] F2 starts a rename only when onRename exists", () => {
  const without = make();
  without.setFocused("a1");
  assert.equal(without.handleKey("F2"), false);

  const withRename = make({ onRename: () => true });
  withRename.setFocused("a1");
  assert.equal(withRename.handleKey("F2"), true);
  assert.equal(withRename.getRenamingId(), "a1");
});

test("[TV-KEY-3][TV-DND-20..22] cut, paste and Escape", async () => {
  const controller = make();
  controller.setFocused("a1");
  assert.equal(controller.handleKey("x", { ctrl: true }), true);
  assert.deepEqual(controller.getCutIds(), ["a1"]);
  assert.equal(controller.handleKey("v", { ctrl: true }), true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(controller.getCutIds(), []);
  assert.equal(controller.model.nodes.get("a1")?.parentId, "a");

  controller.cut(["a1"]);
  assert.equal(controller.handleKey("Escape"), true);
  assert.deepEqual(controller.getCutIds(), []);
});

test("[TV-KEY-4] Alt+Shift+Arrow reorders siblings when enabled", () => {
  const controller = make({ keyboardReorder: true });
  controller.setFocused("a1");
  assert.equal(
    controller.handleKey("ArrowDown", { alt: true, shift: true }),
    true,
  );
  assert.deepEqual(controller.model.nodes.get("a")?.children, [
    "a2",
    "a1",
    "a3",
  ]);
});

test("[TV-TYPE-1..3][TV-FOCUS-3..6] engine typeahead and empty-tree tabindex", () => {
  const items: readonly Item[] = [
    { id: "bao", label: "Báo cáo" },
    { id: "don", label: "Đơn" },
    { id: "khac", label: "Khác" },
  ];
  const run = (keys: readonly string[]): TreeKey | null => {
    const controller = createTreeController<Item>({
      items,
      getId: (item) => item.id,
      getTextValue: (item) => item.label,
      getChildren: () => [],
      selectionMode: "single",
    });
    const tree = document.createElement("div");
    tree.setAttribute("role", "tree");
    const elements = new Map<TreeKey, HTMLElement>();
    for (const item of items) {
      const row = document.createElement("div");
      row.setAttribute("role", "treeitem");
      row.tabIndex = -1;
      tree.append(row);
      elements.set(item.id, row);
    }
    document.body.append(tree);
    const handle = attachTreeInteractions(tree, {
      controller,
      getRowElement: (id) => elements.get(id) ?? null,
      resolveId: (row) => {
        for (const [id, element] of elements) {
          if (element === row) return id;
        }
        return null;
      },
    });
    handle.sync();
    for (const key of keys) {
      tree.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
    }
    const focused = controller.getFocusedId();
    handle.destroy();
    tree.remove();
    return focused;
  };

  assert.equal(run(["b", "a", "o"]), "bao");
  assert.equal(run(["d"]), "don");

  const emptyTree = document.createElement("div");
  document.body.append(emptyTree);
  const emptyController = createTreeController<Item>({
    items: [],
    getId: (item) => item.id,
    getChildren: () => [],
  });
  const emptyHandle = attachTreeInteractions(emptyTree, {
    controller: emptyController,
    getRowElement: () => null,
    resolveId: () => null,
  });
  emptyHandle.sync();
  assert.equal(emptyTree.tabIndex, 0);
  emptyHandle.destroy();
  emptyTree.remove();
});

test("[TV-FOCUS-3] initial tabindex prefers a visible selected row over rows[0]", () => {
  const items: readonly Item[] = [
    { id: "a", label: "A", children: [LEAF("a1"), LEAF("a2")] },
    { id: "b", label: "B" },
  ];
  const controller = createTreeController<Item>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
    selectionMode: "multiple",
    defaultSelected: ["a2"],
  });

  const tree = document.createElement("div");
  tree.setAttribute("role", "tree");
  const elements = new Map<TreeKey, HTMLElement>();
  for (const id of controller.getVisibleIds()) {
    const row = document.createElement("div");
    row.setAttribute("role", "treeitem");
    row.tabIndex = -1;
    tree.append(row);
    elements.set(id, row);
  }
  document.body.append(tree);

  const handle = attachTreeInteractions(tree, {
    controller,
    getRowElement: (id) => elements.get(id) ?? null,
    resolveId: (row) => {
      for (const [id, element] of elements) {
        if (element === row) return id;
      }
      return null;
    },
  });
  handle.sync();

  assert.equal(elements.get("a")?.tabIndex, -1);
  assert.equal(elements.get("a1")?.tabIndex, -1);
  assert.equal(elements.get("a2")?.tabIndex, 0);
  assert.equal(elements.get("b")?.tabIndex, -1);
  handle.destroy();
  tree.remove();
});

test("[TV-KEY-3] Escape without a cut is not consumed, so outer layers can close", () => {
  const controller = make();
  controller.setFocused("a1");
  assert.equal(controller.handleKey("Escape"), false);
  controller.cut(["a1"]);
  assert.equal(controller.handleKey("Escape"), true);
  assert.deepEqual(controller.getCutIds(), []);
});

test("[TV-FOCUS-3] focusing a nested row sets that row as the controller focus", () => {
  const items: readonly Item[] = [
    { id: "a", label: "A", children: [LEAF("a1"), LEAF("a2")] },
    { id: "b", label: "B" },
  ];
  const controller = createTreeController<Item>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
  });
  const tree = document.createElement("div");
  tree.setAttribute("role", "tree");
  const elements = new Map<TreeKey, HTMLElement>();
  const rootA = document.createElement("div");
  rootA.setAttribute("role", "treeitem");
  rootA.tabIndex = -1;
  const group = document.createElement("div");
  group.setAttribute("role", "group");
  rootA.append(group);
  tree.append(rootA);
  elements.set("a", rootA);
  for (const id of ["a1", "a2"]) {
    const row = document.createElement("div");
    row.setAttribute("role", "treeitem");
    row.tabIndex = -1;
    group.append(row);
    elements.set(id, row);
  }
  const rootB = document.createElement("div");
  rootB.setAttribute("role", "treeitem");
  rootB.tabIndex = -1;
  tree.append(rootB);
  elements.set("b", rootB);
  document.body.append(tree);
  const handle = attachTreeInteractions(tree, {
    controller,
    getRowElement: (id) => elements.get(id) ?? null,
    resolveId: (row) => {
      for (const [id, element] of elements) {
        if (element === row) return id;
      }
      return null;
    },
  });

  elements.get("a2")?.focus();
  assert.equal(controller.getFocusedId(), "a2");
  elements.get("a1")?.focus();
  assert.equal(controller.getFocusedId(), "a1");
  handle.destroy();
  tree.remove();
});

test("[TV-LAYOUT-1] horizontal orientation uses Left/Right for depth and Up/Down for siblings", () => {
  const controller = make({ orientation: "horizontal", defaultExpanded: [] });
  controller.setFocused("a");
  assert.equal(controller.handleKey("ArrowRight"), true);
  assert.equal(controller.isExpanded("a"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowRight"), true);
  assert.equal(controller.getFocusedId(), "a1");
  assert.equal(controller.handleKey("ArrowLeft"), true);
  assert.equal(controller.getFocusedId(), "a");
  assert.equal(controller.handleKey("ArrowLeft"), true);
  assert.equal(controller.isExpanded("a"), false);

  const expanded = make({ orientation: "horizontal", defaultExpanded: ["a"] });
  expanded.setFocused("a1");
  assert.equal(expanded.handleKey("ArrowDown"), true);
  assert.equal(expanded.getFocusedId(), "a2");
  assert.equal(expanded.handleKey("ArrowDown"), true);
  assert.equal(expanded.getFocusedId(), "a3");
  assert.equal(expanded.handleKey("ArrowDown"), true);
  assert.equal(expanded.getFocusedId(), "b");
  assert.equal(expanded.handleKey("ArrowUp"), true);
  assert.equal(expanded.getFocusedId(), "a");
});

test("[TV-LAYOUT-1][TV-RTL-1] horizontal orientation flips Left/Right in RTL", () => {
  const rtl = make({
    orientation: "horizontal",
    dir: "rtl",
    defaultExpanded: [],
  });
  rtl.setFocused("a");
  assert.equal(rtl.handleKey("ArrowLeft"), true);
  assert.equal(rtl.isExpanded("a"), true);
  assert.equal(rtl.handleKey("ArrowLeft"), true);
  assert.equal(rtl.getFocusedId(), "a1");
  assert.equal(rtl.handleKey("ArrowRight"), true);
  assert.equal(rtl.getFocusedId(), "a");
});
