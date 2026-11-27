import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createFlatten,
  createRowAccessor,
  createTreeModel,
  createTreeStore,
  escapeTreeKey,
  getRowAriaProps,
  getRowDomId,
  getTreeAriaProps,
  rebuildVisible,
} from "../dist/index.js";
import type { RowStateSnapshot, TreeKey } from "../dist/index.js";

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
      {
        id: "a2",
        label: "A2",
        children: [{ id: "a2x", label: "A2X" }],
      },
      { id: "off", label: "Off", disabled: true },
    ],
  },
  { id: "b", label: "B" },
];

const makeModel = () =>
  createTreeModel({
    items: ITEMS,
    getId: (item: Item) => item.id,
    getChildren: (item: Item) =>
      item.lazy === true ? null : (item.children ?? []),
  });

const setup = (options: Parameters<typeof createTreeStore<Item>>[2] = {}) => {
  const model = makeModel();
  const flat = createFlatten();
  const store = createTreeStore(model, flat, options);
  return { model, flat, store };
};

const visible = (flat: ReturnType<typeof createFlatten>) => [...flat.visible];
const disabledOf = (item: Item) => item.disabled === true;

test("[TV-CTRL-1] controlled state changes only after sync, uncontrolled updates first", () => {
  const expandedChanges: (readonly TreeKey[])[] = [];
  const controlled = setup({
    expanded: [],
    onExpandedChange: (ids) => expandedChanges.push(ids),
    isDisabled: disabledOf,
  });
  controlled.store.expand("a");
  assert.deepEqual(controlled.store.getExpandedIds(), []);
  assert.deepEqual(expandedChanges, [["a"]]);
  assert.deepEqual(visible(controlled.flat), ["a", "b"]);

  controlled.store.sync({ expanded: ["a"] });
  assert.deepEqual(controlled.store.getExpandedIds(), ["a"]);
  assert.deepEqual(visible(controlled.flat), ["a", "a1", "a2", "off", "b"]);
  assert.equal(expandedChanges.length, 1);

  const changes: (readonly TreeKey[])[] = [];
  const uncontrolled = setup({
    defaultExpanded: [],
    onExpandedChange: (ids) => changes.push(ids),
    isDisabled: disabledOf,
  });
  uncontrolled.store.expand("a");
  assert.deepEqual(uncontrolled.store.getExpandedIds(), ["a"]);
  assert.deepEqual(changes, [["a"]]);
});

test("[TV-CTRL-2] switching controlled/uncontrolled warns once and keeps the initial mode", () => {
  const warnings: string[] = [];
  const { store } = setup({
    expanded: [],
    onExpandedChange: () => undefined,
    warn: (message) => warnings.push(message),
  });
  store.sync({ expanded: undefined });
  store.sync({ expanded: undefined });
  assert.equal(warnings.length, 1);
  store.expand("a");
  assert.deepEqual(store.getExpandedIds(), []);
  assert.equal(warnings.length, 1);
});

test("[TV-CTRL-3][TV-CTRL-4] emitted ids are ordered and unchanged sets emit nothing", () => {
  const changes: (readonly TreeKey[])[] = [];
  const { store } = setup({
    defaultExpanded: ["a"],
    selectionMode: "multiple",
    isDisabled: disabledOf,
    onSelectedChange: (ids) => changes.push(ids),
  });
  store.select("a2");
  store.select("b", "toggle");
  store.select("a", "add-range");
  assert.deepEqual(changes.at(-1), ["a", "a1", "a2", "b"]);

  const count = changes.length;
  store.select("a", "add-range");
  assert.equal(changes.length, count);
});

test("[TV-EXP-1] expanding a loaded leaf is a no-op and emits nothing", () => {
  const events: (readonly TreeKey[])[] = [];
  const { store } = setup({
    onExpandedChange: (ids) => events.push(ids),
    isDisabled: disabledOf,
  });
  store.expand("a1");
  store.expand("b");
  assert.deepEqual(events, []);
  assert.deepEqual(store.getExpandedIds(), []);
});

test("[TV-EXP-2] collapsing an ancestor moves focus to it before the slice disappears", () => {
  const focusEvents: (TreeKey | null)[] = [];
  const { store, flat } = setup({
    defaultExpanded: ["a", "a2"],
    defaultFocused: "a2x",
    onFocusedChange: (id) => focusEvents.push(id),
    isDisabled: disabledOf,
  });
  assert.deepEqual(visible(flat), ["a", "a1", "a2", "a2x", "off", "b"]);
  store.collapse("a");
  assert.deepEqual(focusEvents, ["a"]);
  assert.equal(store.getFocusedId(), "a");
  assert.deepEqual(visible(flat), ["a", "b"]);
});

test("[TV-EXP-3] descendants keep their expanded state across collapse and re-expand", () => {
  const { store, flat } = setup({
    defaultExpanded: ["a", "a2"],
    isDisabled: disabledOf,
  });
  store.collapse("a");
  store.expand("a");
  assert.deepEqual(visible(flat), ["a", "a1", "a2", "a2x", "off", "b"]);
  assert.deepEqual(store.getExpandedIds(), ["a", "a2"]);
});

test("[TV-EXP-4] expandAll expands loaded nodes only and never loads lazy branches", () => {
  const model = createTreeModel({
    items: [
      { id: "a", label: "A", children: [{ id: "a1", label: "A1" }] },
      { id: "lazy", label: "Lazy", lazy: true },
    ] as readonly Item[],
    getId: (item: Item) => item.id,
    getChildren: (item: Item) =>
      item.lazy === true ? null : (item.children ?? []),
  });
  const flat = createFlatten();
  const store = createTreeStore(model, flat, {});
  store.expandAll();
  assert.deepEqual(store.getExpandedIds(), ["a"]);
  store.expand("lazy");
  assert.deepEqual(store.getExpandedIds(), ["a", "lazy"]);
});

test("[TV-SEL-1..8] selection modes, ranges, disabled nodes and hidden anchors", () => {
  const none = setup({ selectionMode: "none", defaultExpanded: ["a"] });
  none.store.select("a");
  assert.deepEqual(none.store.getSelectedIds(), []);

  const singleFollows = setup({
    selectionMode: "single",
    selectionFollowsFocus: true,
    isDisabled: disabledOf,
  });
  singleFollows.store.setFocused("a");
  assert.deepEqual(singleFollows.store.getSelectedIds(), ["a"]);
  singleFollows.store.setFocused("off");
  assert.deepEqual(singleFollows.store.getSelectedIds(), ["a"]);
  singleFollows.store.select("off");
  assert.deepEqual(singleFollows.store.getSelectedIds(), ["a"]);

  const single = setup({ selectionMode: "single", isDisabled: disabledOf });
  single.store.setFocused("a");
  assert.deepEqual(single.store.getSelectedIds(), []);
  single.store.select("a1");
  assert.deepEqual(single.store.getSelectedIds(), ["a1"]);

  const multiple = setup({
    selectionMode: "multiple",
    defaultExpanded: ["a"],
    isDisabled: disabledOf,
  });
  multiple.store.select("a1");
  assert.deepEqual(multiple.store.getSelectedIds(), ["a1"]);
  multiple.store.select("a2", "range");
  assert.deepEqual(multiple.store.getSelectedIds(), ["a1", "a2"]);
  multiple.store.select("b", "add-range");
  assert.deepEqual(multiple.store.getSelectedIds(), ["a1", "a2", "b"]);
  multiple.store.select("off");
  assert.deepEqual(multiple.store.getSelectedIds(), ["a1", "a2", "b"]);

  multiple.store.collapse("a");
  assert.deepEqual(multiple.store.getSelectedIds(), ["b", "a1", "a2"]);
  multiple.store.select("a2", "range");
  assert.deepEqual(multiple.store.getSelectedIds(), ["a2"]);

  multiple.store.selectAll();
  assert.deepEqual(multiple.store.getSelectedIds(), [
    "a",
    "b",
    "a1",
    "a2",
    "a2x",
  ]);
});

test("[TV-ARIA-1..8] deterministic ids, tree props and row props", () => {
  assert.equal(escapeTreeKey(1), "n1");
  assert.equal(escapeTreeKey("1"), "s1");
  assert.equal(escapeTreeKey("a b"), "sa_20_b");
  assert.equal(escapeTreeKey("a/b"), "sa_2f_b");
  assert.equal(getRowDomId("tree", 1), "tree-n-n1");
  assert.equal(getRowDomId("tree", "1"), "tree-n-s1");

  const treeProps = getTreeAriaProps({
    treeId: "tree",
    labelId: "tree-label",
    selectionMode: "multiple",
    checkable: false,
  });
  assert.equal(treeProps.role, "tree");
  assert.equal(treeProps["aria-labelledby"], "tree-label");
  assert.equal(treeProps["aria-multiselectable"], "true");
  assert.equal(
    getTreeAriaProps({
      treeId: "t",
      labelId: "l",
      selectionMode: "single",
      checkable: false,
    })["aria-multiselectable"],
    undefined,
  );

  const model = makeModel();
  const flat = createFlatten();
  rebuildVisible(model, new Set(["a"]), flat);
  const rows = createRowAccessor(model, flat, { isDisabled: disabledOf });
  const base: RowStateSnapshot = {
    expanded: new Set(["a"]),
    selected: new Set(["a1"]),
    checked: () => "unchecked",
    focused: "a1",
    renaming: null,
    dragging: null,
    dropPosition: () => null,
    cut: new Set(),
    pending: new Set(),
  };
  const parent = rows.getRowAt(0, base);
  const child = rows.getRowAt(1, base);
  assert.ok(parent && child);

  const parentProps = getRowAriaProps(
    parent,
    { selectionMode: "single", checkable: false },
    "tree",
    "lbl-a",
  );
  assert.equal(parentProps.role, "treeitem");
  assert.equal(parentProps.id, "tree-n-sa");
  assert.equal(parentProps["aria-level"], "1");
  assert.equal(parentProps["aria-posinset"], "1");
  assert.equal(parentProps["aria-setsize"], "2");
  assert.equal(parentProps["aria-expanded"], "true");
  assert.equal(parentProps["aria-labelledby"], "lbl-a");

  const leafProps = getRowAriaProps(
    child,
    { selectionMode: "single", checkable: false },
    "tree",
    "lbl-a1",
  );
  assert.equal("aria-expanded" in leafProps, false);
  assert.equal(leafProps["aria-selected"], "true");
  assert.equal("aria-checked" in leafProps, false);

  const checkedProps = getRowAriaProps(
    parent,
    { selectionMode: "none", checkable: true },
    "tree",
    undefined,
  );
  assert.equal("aria-selected" in checkedProps, false);
  assert.equal(checkedProps["aria-checked"], "false");

  const mixed = rows.getRowAt(0, { ...base, checked: () => "indeterminate" });
  assert.ok(mixed);
  assert.equal(
    getRowAriaProps(
      mixed,
      { selectionMode: "none", checkable: true },
      "tree",
      undefined,
    )["aria-checked"],
    "mixed",
  );

  const busy = getRowAriaProps(
    { ...parent, loadState: "loading" },
    { selectionMode: "single", checkable: false },
    "tree",
    undefined,
  );
  assert.equal(busy["aria-busy"], "true");

  const disabled = rows.getRowAt(2, base);
  assert.ok(disabled);
  assert.equal(disabled.id, "a2");
  const disabledProps = getRowAriaProps(
    { ...disabled, disabled: true },
    { selectionMode: "single", checkable: false },
    "tree",
    undefined,
  );
  assert.equal(disabledProps["aria-disabled"], "true");
});
