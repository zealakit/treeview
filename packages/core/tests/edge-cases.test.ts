import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createFlatten,
  createTreeController,
  createTreeModel,
  getIndex,
  rebuildVisible,
  spliceCollapse,
} from "../dist/index.js";

type NodeItem = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly NodeItem[];
};

type FlatItem = {
  readonly id: string;
  readonly parentId: string | null;
  readonly label: string;
};

test("[TEST-TV-01] * (expandSiblings) expands synchronous siblings without loadChildren", () => {
  const items: readonly NodeItem[] = [
    { id: "a", label: "A", children: [{ id: "a1", label: "A1" }] },
    { id: "b", label: "B", children: [{ id: "b1", label: "B1" }] },
    { id: "c", label: "C" },
  ];
  const controller = createTreeController<NodeItem>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultFocused: "a",
  });

  const handled = controller.handleKey("*");
  assert.equal(handled, true);
  assert.deepEqual(controller.getExpandedIds(), ["a", "b"]);
  assert.deepEqual(controller.getVisibleIds(), ["a", "a1", "b", "b1", "c"]);
});

test("[TEST-TV-02] Alt+Shift+ArrowLeft outdents using parent sibling index and respects RTL", async () => {
  const items: readonly NodeItem[] = [
    {
      id: "first",
      label: "First",
      children: [
        { id: "f1", label: "F1" },
        { id: "f2", label: "F2" },
      ],
    },
    {
      id: "parent",
      label: "Parent",
      children: [{ id: "child", label: "Child" }],
    },
    { id: "last", label: "Last" },
  ];

  const moves: { parentId: string | number | null; index: number }[] = [];
  const controller = createTreeController<NodeItem>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["first", "parent"],
    defaultFocused: "child",
    keyboardReorder: true,
    onMove: (event) => {
      const firstMove = event.moves[0];
      if (firstMove !== undefined) moves.push(firstMove.to);
    },
  });

  const outdent = controller.handleKey("ArrowLeft", { alt: true, shift: true });
  assert.equal(outdent, true);
  await Promise.resolve();
  // "parent" is sibling index 1 at root, so outdenting "child" places it at root index 2 (after "parent").
  assert.deepEqual(moves[0], { parentId: null, index: 2 });

  // RTL: Alt+Shift+ArrowLeft indents into previous sibling, Alt+Shift+ArrowRight outdents.
  const rtlMoves: { parentId: string | number | null; index: number }[] = [];
  const rtl = createTreeController<NodeItem>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["first", "parent"],
    defaultFocused: "parent",
    keyboardReorder: true,
    dir: "rtl",
    onMove: (event) => {
      const firstMove = event.moves[0];
      if (firstMove !== undefined) rtlMoves.push(firstMove.to);
    },
  });

  assert.equal(
    rtl.handleKey("ArrowLeft", { alt: true, shift: true }, "rtl"),
    true,
  );
  await Promise.resolve();
  assert.equal(rtlMoves[0]?.parentId, "first");

  rtl.setFocused("parent");
  assert.equal(
    rtl.handleKey("ArrowRight", { alt: true, shift: true }, "rtl"),
    true,
  );
  await Promise.resolve();
  assert.equal(rtlMoves[1]?.parentId, null);
});

test("[TEST-TV-03] controlled checked and filterQuery wait for sync()", () => {
  const items: readonly NodeItem[] = [
    { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha One" }] },
    { id: "b", label: "Beta" },
  ];
  const checkedEmits: (readonly (string | number)[])[] = [];
  const filterEmits: string[] = [];

  const controller = createTreeController<NodeItem>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    checkable: true,
    checked: [],
    onCheckedChange: (ids) => checkedEmits.push(ids),
    filterQuery: "",
    onFilterQueryChange: (q) => filterEmits.push(q),
  });

  controller.toggleCheck("a");
  assert.deepEqual(controller.getCheckedIds(), []);
  assert.deepEqual(checkedEmits, [["a", "a1"]]);

  controller.sync({ checked: ["a", "a1"] });
  assert.deepEqual(controller.getCheckedIds(), ["a", "a1"]);

  controller.setFilterQuery("Beta");
  assert.equal(controller.getFilterQuery(), "");
  assert.deepEqual(filterEmits, ["Beta"]);

  controller.sync({ filterQuery: "Beta" });
  assert.equal(controller.getFilterQuery(), "Beta");
  assert.deepEqual(controller.getVisibleIds(), ["b"]);
});

test("[TEST-TV-04] 10,000-node getRow/getRowAt stays O(1) and flatten dirtyFrom advances", () => {
  const items: NodeItem[] = [];
  const defaultExpanded: string[] = [];
  for (let i = 0; i < 5000; i += 1) {
    const id = `p-${i}`;
    defaultExpanded.push(id);
    items.push({
      id,
      label: `Parent ${i}`,
      children: [{ id: `c-${i}`, label: `Child ${i}` }],
    });
  }

  const controller = createTreeController<NodeItem>({
    items,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded,
  });

  const start = performance.now();
  for (let i = 0; i < 10000; i += 1) {
    const row = controller.getRowAt(i);
    assert.ok(row !== null);
  }
  const elapsed = performance.now() - start;
  assert.ok(
    elapsed < 500,
    `expected 10k getRowAt calls < 500ms, got ${elapsed.toFixed(1)}ms`,
  );

  // Verify flatten.ts dirtyFrom advances monotonically
  const model = createTreeModel<NodeItem>({
    items,
    getId: (item) => item.id,
    getChildren: (item) => item.children ?? [],
  });
  const flat = createFlatten();
  const expanded = new Set<string | number>(["p-0", "p-1"]);
  rebuildVisible(model, expanded, flat);
  assert.equal(flat.dirtyFrom, flat.visible.length);

  expanded.delete("p-0");
  spliceCollapse(model, "p-0", flat);
  assert.equal(flat.dirtyFrom, flat.visible.length);

  flat.dirtyFrom = 0;
  const idx = getIndex(model, flat, "p-5");
  assert.equal(idx, 6);
  assert.equal(flat.dirtyFrom, 7);

  const missing = getIndex(model, flat, "does-not-exist");
  assert.equal(missing, -1);
  assert.equal(flat.dirtyFrom, flat.visible.length);
});

test("[TEST-TV-05] 10,000-deep linear chain does not overflow stack and cycles preserve valid subtrees", () => {
  // 10,000-deep nested chain
  let nested: NodeItem = { id: "n-9999", label: "Leaf" };
  for (let i = 9998; i >= 0; i -= 1) {
    nested = { id: `n-${i}`, label: `Node ${i}`, children: [nested] };
  }

  const controller = createTreeController<NodeItem>({
    items: [nested],
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    checkable: true,
  });
  controller.expandAll();
  assert.equal(controller.getRowCount(), 10000);
  controller.toggleCheck("n-0");
  assert.equal(controller.getCheckState("n-9999"), "checked");
  assert.equal(controller.getCheckedIds().length, 10000);
  controller.collapseAll();
  assert.equal(controller.getRowCount(), 1);

  // Cyclic flat input: A <-> B with valid child C -> A
  const cyclic: readonly FlatItem[] = [
    { id: "A", parentId: "B", label: "A" },
    { id: "B", parentId: "A", label: "B" },
    { id: "C", parentId: "A", label: "C" },
  ];
  const model = createTreeModel<FlatItem>(
    {
      items: cyclic,
      getId: (item) => item.id,
      getParentId: (item) => item.parentId,
    },
    { orphans: "root" },
  );
  assert.equal(model.nodes.get("C")?.parentId, "A");
  assert.ok(model.nodes.get("A")?.children?.includes("C"));
  assert.equal(model.roots.includes("C"), false);
});

test("[TEST-TV-06] controller.destroy() clears store listeners", () => {
  const controller = createTreeController<NodeItem>({
    items: [{ id: "a", label: "A", children: [{ id: "a1", label: "A1" }] }],
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
  });
  let calls = 0;
  controller.subscribe(() => {
    calls += 1;
  });
  controller.expand("a");
  assert.equal(calls, 1);

  controller.destroy();
  controller.collapse("a");
  assert.equal(calls, 1);
});
