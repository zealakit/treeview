import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createFlatten,
  createRowAccessor,
  createTreeModel,
  fullRecomputeVisible,
  getIndex,
  getPath,
  isDescendant,
  rebuildModel,
  rebuildVisible,
  spliceCollapse,
  spliceExpand,
  EMPTY_ROW_STATE,
} from "../dist/index.js";
import type { TreeKey } from "../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly parentId?: TreeKey | null;
  readonly label: string;
  readonly children?: readonly Item[];
  readonly lazy?: boolean;
};

const flat = (items: readonly Item[]) =>
  createTreeModel({
    items,
    getId: (item) => item.id,
    getParentId: (item) => item.parentId ?? null,
  });

const nested = (items: readonly Item[]) =>
  createTreeModel({
    items,
    getId: (item) => item.id,
    getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
  });

const labels = (model: ReturnType<typeof flat>, ids: readonly TreeKey[]) =>
  ids.map((id) => model.nodes.get(id)?.item.label);

test("[TV-DATA-1] duplicate keys warn once and keep the first item", () => {
  const warnings: string[] = [];
  const model = createTreeModel(
    {
      items: [
        { id: "a", label: "First" },
        { id: "a", label: "Second" },
      ],
      getId: (item) => item.id,
      getParentId: () => null,
    },
    { warn: (message) => warnings.push(message) },
  );
  assert.equal(model.nodes.size, 1);
  assert.equal(model.nodes.get("a")?.item.label, "First");
  assert.equal(warnings.length, 1);
});

test("[TV-DATA-2][TV-E-4] missing parents and cycles never loop", () => {
  const warnings: string[] = [];
  const cyclic = [
    { id: "a", parentId: "b", label: "A" },
    { id: "b", parentId: "a", label: "B" },
    { id: "c", parentId: "missing", label: "C" },
  ];
  const rooted = createTreeModel(
    {
      items: cyclic,
      getId: (item) => item.id,
      getParentId: (item) => item.parentId,
    },
    { warn: (message) => warnings.push(message) },
  );
  assert.deepEqual([...rooted.nodes.keys()].sort(), ["a", "b", "c"].sort());
  assert.deepEqual([...rooted.roots].sort(), ["a", "b", "c"].sort());
  for (const node of rooted.nodes.values()) {
    assert.equal(node.depth, 0);
    assert.equal(node.parentId, null);
  }

  warnings.length = 0;
  const dropped = createTreeModel(
    {
      items: cyclic,
      getId: (item) => item.id,
      getParentId: (item) => item.parentId,
    },
    { orphans: "drop", warn: (message) => warnings.push(message) },
  );
  assert.equal(dropped.nodes.size, 0);
  assert.equal(dropped.roots.length, 0);
  assert.ok(warnings.length > 0);
});

test("[TV-DATA-3] numeric and string keys are distinct", () => {
  const model = createTreeModel({
    items: [
      { id: 1, label: "number" },
      { id: "1", label: "string" },
    ],
    getId: (item) => item.id,
    getParentId: () => null,
  });
  assert.equal(model.nodes.size, 2);
  assert.equal(model.nodes.get(1)?.item.label, "number");
  assert.equal(model.nodes.get("1")?.item.label, "string");
});

test("[TV-DATA-4] user items are never mutated", () => {
  const items = Object.freeze([
    Object.freeze({ id: "a", label: "A", children: Object.freeze([]) }),
  ]);
  const first = items[0];
  assert.ok(first);
  const model = nested(items);
  assert.equal(model.nodes.get("a")?.item, first);
  assert.deepEqual(first.children, []);
});

test("[TV-DATA-5] rebuild preserves surviving nodes and reports removed ids", () => {
  const model = flat([
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ]);
  const { removed } = rebuildModel(model, {
    items: [
      { id: "a", label: "A2" },
      { id: "c", label: "C" },
    ],
    getId: (item) => item.id,
    getParentId: () => null,
  });
  assert.deepEqual([...model.nodes.keys()].sort(), ["a", "c"]);
  assert.equal(model.nodes.get("a")?.item.label, "A2");
  assert.deepEqual([...removed], ["b"]);
});

test("[TV-FLAT-1] visible lists expanded ancestors in DFS pre-order", () => {
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [
        { id: "a1", label: "A1" },
        { id: "a2", label: "A2", children: [{ id: "a2x", label: "A2X" }] },
      ],
    },
    { id: "b", label: "B" },
  ]);
  const visible = fullRecomputeVisible(model, new Set(["a", "a2"]));
  assert.deepEqual(labels(model, visible), ["A", "A1", "A2", "A2X", "B"]);
});

test("[TV-FLAT-2] incremental expand splices the subtree, collapse removes it", () => {
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [
        { id: "a1", label: "A1" },
        {
          id: "a2",
          label: "A2",
          children: [{ id: "a2x", label: "A2X" }],
        },
      ],
    },
    { id: "b", label: "B" },
  ]);
  const expanded = new Set<TreeKey>();
  const state = createFlatten();
  rebuildVisible(model, expanded, state);
  assert.deepEqual(labels(model, state.visible), ["A", "B"]);

  expanded.add("a");
  spliceExpand(model, expanded, "a", state);
  assert.deepEqual(labels(model, state.visible), ["A", "A1", "A2", "B"]);

  expanded.add("a2");
  spliceExpand(model, expanded, "a2", state);
  assert.deepEqual(labels(model, state.visible), ["A", "A1", "A2", "A2X", "B"]);

  expanded.delete("a");
  spliceCollapse(model, "a", state);
  assert.deepEqual(labels(model, state.visible), ["A", "B"]);
  assert.deepEqual(
    [...state.visible],
    fullRecomputeVisible(model, new Set(["a2"])),
  );
});

test("[TV-FLAT-3] getIndex resolves exact indexes after arbitrary splices", () => {
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [
        {
          id: "a1",
          label: "A1",
          children: [{ id: "x", label: "X" }],
        },
        { id: "a2", label: "A2" },
      ],
    },
    { id: "b", label: "B" },
  ]);
  const expanded = new Set<TreeKey>(["a", "a1"]);
  const state = createFlatten();
  rebuildVisible(model, expanded, state);
  assert.equal(getIndex(model, state, "x"), 2);
  assert.equal(getIndex(model, state, "b"), 4);
  expanded.delete("a1");
  spliceCollapse(model, "a1", state);
  assert.equal(getIndex(model, state, "b"), 3);
  expanded.add("a1");
  spliceExpand(model, expanded, "a1", state);
  assert.equal(getIndex(model, state, "x"), 2);
  assert.equal(getIndex(model, state, "b"), 4);
  assert.equal(getIndex(model, state, "nope"), -1);
});

test("[TV-FLAT-4] depth follows the model across a rebuild", () => {
  const model = nested([
    { id: "a", label: "A", children: [{ id: "b", label: "B" }] },
  ]);
  assert.equal(model.nodes.get("a")?.depth, 0);
  assert.equal(model.nodes.get("b")?.depth, 1);
  rebuildModel(model, {
    items: [
      {
        id: "a",
        label: "A",
        children: [
          { id: "mid", label: "Mid", children: [{ id: "b", label: "B" }] },
        ],
      },
    ],
    getId: (item) => item.id,
    getChildren: (item) => item.children ?? [],
  });
  assert.equal(model.nodes.get("b")?.depth, 2);
  assert.equal(model.nodes.get("b")?.parentId, "mid");
});

test("[TV-FLAT-5] random expand/collapse matches a full DFS recompute", () => {
  let seed = 0x12345678;
  const random = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [
        {
          id: "a1",
          label: "A1",
          children: [
            { id: "a1x", label: "A1X" },
            { id: "a1y", label: "A1Y" },
          ],
        },
        { id: "a2", label: "A2" },
      ],
    },
    { id: "b", label: "B", children: [{ id: "b1", label: "B1" }] },
  ]);
  const parents = new Set(["a", "a1", "b"]);
  const expanded = new Set<TreeKey>();
  const state = createFlatten();
  rebuildVisible(model, expanded, state);

  for (let step = 0; step < 240; step += 1) {
    const choices = [...parents];
    const id = choices[Math.floor(random() * choices.length)];
    if (id === undefined) throw new Error("no parent");
    if (random() < 0.5) {
      if (!expanded.has(id)) {
        expanded.add(id);
        spliceExpand(model, expanded, id, state);
      }
    } else if (expanded.has(id)) {
      expanded.delete(id);
      spliceCollapse(model, id, state);
    }
    const naive = fullRecomputeVisible(model, expanded);
    assert.deepEqual(state.visible, naive, `step ${step}`);
    for (const [index, key] of naive.entries()) {
      assert.equal(
        getIndex(model, state, key),
        index,
        `step ${step} key ${String(key)}`,
      );
    }
  }
});

test("[TV-ROW-1][TV-ROW-2][TV-ROW-3] rows are lazy, identity-stable and sized by loaded siblings", () => {
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [
        { id: "a1", label: "A1" },
        { id: "a2", label: "A2" },
        { id: "a3", label: "A3" },
      ],
    },
    { id: "b", label: "B" },
  ]);
  const expanded = new Set<TreeKey>(["a"]);
  const state = createFlatten();
  rebuildVisible(model, expanded, state);
  const rows = createRowAccessor(model, state);
  const snapshot = { ...EMPTY_ROW_STATE, expanded };

  const row = rows.getRowAt(1, snapshot);
  assert.ok(row);
  assert.equal(row.id, "a1");
  assert.equal(row.level, 2);
  assert.equal(row.posinset, 1);
  assert.equal(row.setsize, 3);
  assert.equal(row.hasChildren, false);
  assert.equal(row.selected, false);
  assert.equal(row.checked, "unchecked");

  assert.equal(rows.getRowAt(1, snapshot), row);
  const focused = rows.getRowAt(1, { ...snapshot, focused: "a1" });
  assert.notEqual(focused, row);
  assert.equal(focused?.focused, true);

  const b = rows.getRowAt(4, snapshot);
  assert.ok(b);
  assert.equal(b.level, 1);
  assert.equal(b.posinset, 2);
  assert.equal(b.setsize, 2);
});

test("[TV-E-4] getPath and isDescendant guard against corrupt parent chains", () => {
  const model = nested([
    {
      id: "a",
      label: "A",
      children: [{ id: "b", label: "B", children: [{ id: "c", label: "C" }] }],
    },
  ]);
  assert.deepEqual(getPath(model, "c"), ["a", "b", "c"]);
  assert.equal(isDescendant(model, "c", "a"), true);
  assert.equal(isDescendant(model, "a", "c"), false);

  const corrupt = flat([
    { id: "x", label: "X" },
    { id: "y", label: "Y" },
  ]);
  const x = corrupt.nodes.get("x");
  const y = corrupt.nodes.get("y");
  assert.ok(x && y);
  x.parentId = "y";
  y.parentId = "x";
  assert.deepEqual(getPath(corrupt, "x"), ["x"]);
});
