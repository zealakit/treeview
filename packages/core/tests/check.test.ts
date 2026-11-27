import assert from "node:assert/strict";
import { test } from "node:test";

import { createCheckState, createTreeModel } from "../dist/index.js";
import type {
  CheckState,
  TreeKey,
  TreeSelectionOrCheckOptions,
} from "../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly disabled?: boolean;
  readonly children?: readonly Item[];
  readonly lazy?: boolean;
};

const ITEMS: readonly Item[] = [
  {
    id: "a",
    label: "A",
    children: [
      { id: "a1", label: "A1" },
      { id: "a2", label: "A2", children: [{ id: "a2x", label: "A2X" }] },
      { id: "off", label: "Off", disabled: true },
    ],
  },
  { id: "b", label: "B", children: [{ id: "b1", label: "B1" }] },
];

const makeModel = () =>
  createTreeModel({
    items: ITEMS,
    getId: (item: Item) => item.id,
    getChildren: (item: Item) =>
      item.lazy === true ? null : (item.children ?? []),
  });

const disabledOf = (item: Item) => item.disabled === true;

test("[TV-CHK-1] cascade checks all loaded non-disabled descendants and updates ancestors in O(depth)", () => {
  const model = makeModel();
  const checks = createCheckState(model, { isDisabled: disabledOf });
  checks.setChecked("a", true);
  assert.equal(checks.getCheckState("a"), "checked");
  assert.equal(checks.getCheckState("a1"), "checked");
  assert.equal(checks.getCheckState("a2"), "checked");
  assert.equal(checks.getCheckState("a2x"), "checked");
  assert.equal(checks.getCheckState("off"), "unchecked");
  assert.equal(checks.getCheckState("b"), "unchecked");
  assert.deepEqual(checks.agg.get("a"), { total: 2, checked: 2, mixed: 0 });

  checks.setChecked("a2x", false);
  assert.equal(checks.getCheckState("a2"), "unchecked");
  assert.equal(checks.getCheckState("a"), "indeterminate");
  assert.deepEqual(checks.agg.get("a"), { total: 2, checked: 1, mixed: 0 });

  checks.setChecked("a", false);
  assert.equal(checks.getCheckState("a1"), "unchecked");
  assert.equal(checks.getCheckState("a2"), "unchecked");
  assert.equal(checks.getCheckState("a"), "unchecked");
});

test("[TV-CHK-2] an indeterminate parent toggles to checked", () => {
  const model = makeModel();
  const checks = createCheckState(model, { isDisabled: disabledOf });
  checks.setChecked("a1", true);
  assert.equal(checks.getCheckState("a"), "indeterminate");
  checks.toggleCheck("a");
  assert.equal(checks.getCheckState("a"), "checked");
  assert.equal(checks.getCheckState("a2x"), "checked");
  assert.equal(checks.getCheckState("off"), "unchecked");
});

test("[TV-CHK-3][TV-CHK-4] disabled nodes keep their state, are not counted, and ignore toggles", () => {
  const model = makeModel();
  const checks = createCheckState(model, { isDisabled: disabledOf });
  checks.setChecked("off", true);
  assert.equal(checks.getCheckState("off"), "unchecked");
  assert.deepEqual(checks.agg.get("a"), { total: 2, checked: 0, mixed: 0 });

  checks.setChecked("a1", true);
  checks.setChecked("a", true);
  assert.equal(checks.getCheckState("off"), "unchecked");
  checks.setChecked("off", false);
  assert.equal(checks.getCheckState("off"), "unchecked");
});

test("[TV-CHK-5] cascade false keeps independent states and never reports indeterminate", () => {
  const model = makeModel();
  const checks = createCheckState(model, {
    cascade: false,
    isDisabled: disabledOf,
  });
  checks.setChecked("a1", true);
  assert.equal(checks.getCheckState("a"), "unchecked");
  assert.equal(checks.getCheckState("a1"), "checked");
  checks.setChecked("a", true);
  assert.equal(checks.getCheckState("a"), "checked");
  assert.equal(checks.getCheckState("a2"), "unchecked");
  for (const node of model.nodes.values()) {
    assert.notEqual(checks.getCheckState(node.id), "indeterminate");
  }
});

test("[TV-CHK-6][TV-CHK-9] an unloaded checked node passes its state to loaded children", () => {
  const model = createTreeModel({
    items: [
      { id: "p", label: "P", lazy: true },
      { id: "q", label: "Q" },
    ] as readonly Item[],
    getId: (item: Item) => item.id,
    getChildren: (item: Item) =>
      item.lazy === true ? null : (item.children ?? []),
  });
  const checks = createCheckState(model, { isDisabled: disabledOf });
  checks.applyInitialChecked(["p"]);
  assert.equal(checks.getCheckState("p"), "checked");
  assert.equal(checks.pendingChecked.has("p"), true);

  const parent = model.nodes.get("p");
  assert.ok(parent);
  parent.children = ["p1", "p2"];
  parent.loadState = "loaded";
  model.nodes.set("p1", {
    id: "p1",
    item: { id: "p1", label: "P1" },
    parentId: "p",
    children: [],
    depth: 1,
    loadState: "loaded",
  });
  model.nodes.set("p2", {
    id: "p2",
    item: { id: "p2", label: "P2" },
    parentId: "p",
    children: [],
    depth: 1,
    loadState: "loaded",
  });
  checks.onChildrenLoaded("p");
  assert.equal(checks.getCheckState("p1"), "checked");
  assert.equal(checks.getCheckState("p2"), "checked");
  assert.equal(checks.getCheckState("p"), "checked");
  assert.equal(checks.pendingChecked.has("p"), false);
});

test("[TV-CHK-7] random toggles always match a naive full recompute", () => {
  let seed = 0x9e3779b9;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const model = makeModel();
  const checks = createCheckState(model, { isDisabled: disabledOf });
  const ids = [...model.nodes.keys()];
  for (let step = 0; step < 320; step += 1) {
    const id = ids[Math.floor(random() * ids.length)];
    if (id === undefined) continue;
    if (random() < 0.5) checks.toggleCheck(id);
    else checks.setChecked(id, random() < 0.5);
    for (const node of model.nodes.values()) {
      const state = checks.getCheckState(node.id);
      if (node.children === null || node.children.length === 0) continue;
      const expected: CheckState = (() => {
        const enabledLeaves: TreeKey[] = [];
        const collect = (current: TreeKey, seen: Set<TreeKey>): void => {
          if (seen.has(current)) return;
          seen.add(current);
          const entry = model.nodes.get(current);
          if (entry === undefined || disabledOf(entry.item)) return;
          if (entry.children === null || entry.children.length === 0) {
            enabledLeaves.push(current);
            return;
          }
          for (const child of entry.children) collect(child, seen);
        };
        collect(node.id, new Set());
        const states = enabledLeaves.map((leaf) => checks.getCheckState(leaf));
        if (states.every((value) => value === "checked")) return "checked";
        if (states.every((value) => value === "unchecked")) return "unchecked";
        return "indeterminate";
      })();
      assert.equal(state, expected, `step ${step}, node ${String(node.id)}`);
    }
  }
});

test("[TV-CHK-10][TV-CHK-11] export strategies return the exact sets", () => {
  const model = makeModel();
  const checks = createCheckState(model, { isDisabled: disabledOf });
  checks.setChecked("a", true);
  checks.setChecked("b1", true);
  assert.deepEqual(checks.getCheckedIds("all"), [
    "a",
    "a1",
    "a2",
    "a2x",
    "b",
    "b1",
  ]);
  assert.deepEqual(checks.getCheckedIds("leaves"), ["a1", "a2x", "b1"]);
  assert.deepEqual(checks.getCheckedIds("parents"), ["a", "a2", "b"]);
  assert.deepEqual(checks.getCheckedIds(), ["a", "a1", "a2", "a2x", "b", "b1"]);

  checks.setChecked("a2x", false);
  assert.deepEqual(checks.getCheckedIds("all"), ["a1", "b", "b1"]);
  assert.deepEqual(checks.getCheckedIds("parents"), ["b"]);
});

test("[TV-CHK-11] checkable cannot be combined with multiple selection (type error)", () => {
  // @ts-expect-error -- checkable: true narrows selectionMode to "none" (TV-CHK-11)
  const invalid: TreeSelectionOrCheckOptions = {
    checkable: true,
    selectionMode: "multiple",
  };
  assert.ok(invalid);
});
