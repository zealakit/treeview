import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attachTreeInteractions,
  createTreeController,
  evaluateTreeFilter,
  createTreeModel,
  normalizeFilterText,
  projectDepthDrop,
} from "../dist/index.js";
import { getDropZone } from "@zealakit/ui-engine/drag";
import type { TreeKey } from "../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  {
    id: "docs",
    label: "Documents",
    children: [
      { id: "bao", label: "Báo cáo" },
      { id: "don", label: "Đơn" },
    ],
  },
  { id: "other", label: "Khác" },
];

const make = (overrides: Record<string, unknown> = {}) =>
  createTreeController<Item>({
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["docs"],
    ...overrides,
  });

test("[TV-FLT-1] hide mode matches Vietnamese diacritics and keeps ancestors", () => {
  const controller = make({ defaultFilterQuery: "bao" });
  assert.deepEqual(controller.getVisibleIds(), ["docs", "bao"]);
  assert.equal(controller.isFilterMatch("bao"), true);
  assert.equal(controller.isFilterAncestor("docs"), true);
  assert.equal(controller.isFilterMatch("docs"), false);
  controller.setFilterQuery("");
  assert.deepEqual(controller.getVisibleIds(), ["docs", "bao", "don", "other"]);
});

test("[TV-FLT-2] auto-expand restores the exact pre-filter expanded set", () => {
  const controller = make({ defaultFilterQuery: "bao" });
  assert.equal(controller.isExpanded("docs"), true);
  controller.setFilterQuery("");
  assert.deepEqual(controller.getExpandedIds(), ["docs"]);
});

test("[TV-FLT-3] highlight mode keeps every row and flags matches", () => {
  const controller = make({
    filterMode: "highlight",
    defaultFilterQuery: "bao",
  });
  assert.deepEqual(controller.getVisibleIds(), ["docs", "bao", "don", "other"]);
  assert.equal(controller.isFilterMatch("bao"), true);
  assert.equal(controller.isFilterAncestor("docs"), true);
});

test("[TV-FLT-4] controlled filterQuery emits and only sync applies", () => {
  const changes: string[] = [];
  const controller = make({
    filterQuery: "",
    onFilterQueryChange: (query: string) => changes.push(query),
  });
  controller.setFilterQuery("bao");
  assert.deepEqual(changes, ["bao"]);
  assert.equal(controller.getFilterQuery(), "");
  assert.equal(controller.getVisibleIds().length, 4);
  controller.syncFilterQuery("bao");
  assert.equal(controller.getFilterQuery(), "bao");
  assert.deepEqual(controller.getVisibleIds(), ["docs", "bao"]);
  controller.syncFilterQuery("zzz");
  assert.deepEqual(controller.getVisibleIds(), []);
});

test("[TV-RTL-1] auto direction resolves from the mounted element", () => {
  const controller = make({ dir: "auto", defaultExpanded: [] });
  const tree = document.createElement("div");
  tree.setAttribute("dir", "rtl");
  tree.setAttribute("role", "tree");
  const rows = new Map<TreeKey, HTMLElement>();
  for (const id of ["docs", "bao", "don", "other"]) {
    const row = document.createElement("div");
    row.setAttribute("role", "treeitem");
    tree.append(row);
    rows.set(id, row);
  }
  document.body.append(tree);
  const handle = attachTreeInteractions(tree, {
    controller,
    getRowElement: (id) => rows.get(id) ?? null,
    resolveId: (row) => {
      for (const [id, element] of rows) if (element === row) return id;
      return null;
    },
  });
  rows.get("docs")?.focus();
  rows
    .get("docs")
    ?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
  assert.equal(controller.isExpanded("docs"), true);
  handle.destroy();
  tree.remove();
});

test("[TV-RTL-2] RTL flips drop zones and depth projection", () => {
  const rect = { x: 0, y: 0, width: 100, height: 20 };
  assert.equal(
    getDropZone(
      rect,
      { x: 2, y: 10 },
      { axis: "x", inside: true, direction: "ltr" },
    ),
    "before",
  );
  assert.equal(
    getDropZone(
      rect,
      { x: 2, y: 10 },
      { axis: "x", inside: true, direction: "rtl" },
    ),
    "after",
  );
  assert.equal(projectDepthDrop({ baseDepth: 1, dx: 16, dir: "rtl" }).depth, 0);
});

test("[TV-FLT-1] evaluateTreeFilter is available as a pure helper", () => {
  const model = createTreeModel({
    items: ITEMS,
    getId: (item: Item) => item.id,
    getChildren: (item: Item) => item.children ?? [],
  });
  const result = evaluateTreeFilter(
    model,
    "bao",
    (item, query) =>
      normalizeFilterText(item.label).includes(normalizeFilterText(query)),
    "hide",
  );
  assert.equal(result.active, true);
  assert.deepEqual([...result.matchedIds], ["bao"]);
  assert.deepEqual([...result.ancestorIds], ["docs"]);
  assert.equal(normalizeFilterText("Báo Cáo"), "bao cao");
});
