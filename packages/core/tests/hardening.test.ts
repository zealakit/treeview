import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createCheckState,
  createTreeModel,
  detachNodes,
  evaluateTreeFilter,
  orderTreeKeys,
  topmostDraggedIds,
  validateMove,
  type TreeKey,
} from "../dist/index.js";

type NodeItem = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly NodeItem[];
};

function buildWideAndDeep(count: number): NodeItem[] {
  const items: NodeItem[] = [];
  const groupSize = 10;
  for (let i = 0; i < count; i += groupSize) {
    const children: NodeItem[] = [];
    for (let j = 1; j < groupSize && i + j < count; j += 1) {
      children.push({ id: `n-${i + j}`, label: `Item ${i + j}` });
    }
    items.push({ id: `n-${i}`, label: `Group ${i}`, children });
  }
  return items;
}

function measureMs(fn: () => void): number {
  const start = performance.now();
  fn();
  return performance.now() - start;
}

test("hardening P0.2: validateMove rejects 2-level folder dropped at maxDepth - 1", () => {
  const items: NodeItem[] = [
    {
      id: "folder",
      label: "Folder",
      children: [{ id: "leaf", label: "Leaf" }],
    },
    {
      id: "target-root",
      label: "Target Root",
      children: [{ id: "target-child", label: "Target Child", children: [] }],
    },
  ];
  const model = createTreeModel<NodeItem>({
    items,
    getId: (item) => item.id,
    getChildren: (item) => item.children,
  });

  // target-child is at depth 1; maxDepth = 2. Dropping a 2-level folder (height 1)
  // at target-child would place "leaf" at depth 1 + 1 + 1 = 3 > maxDepth (2).
  const rejected = validateMove({
    model,
    ids: ["folder"],
    target: { parentId: "target-child", index: 0 },
    maxDepth: 2,
  });
  assert.deepEqual(rejected, { ok: false, reason: "max-depth" });

  // Dropping at target-root (depth 0) places folder at depth 1 and leaf at depth 2 <= 2.
  const allowed = validateMove({
    model,
    ids: ["folder"],
    target: { parentId: "target-root", index: 0 },
    maxDepth: 2,
  });
  assert.equal(allowed.ok, true);
});

test("hardening P0.3: 5,000-node filter, orderTreeKeys, topmostDraggedIds, setCheckedIds, and detachNodes scale linearly", () => {
  const smallItems = buildWideAndDeep(500);
  const largeItems = buildWideAndDeep(5000);

  const smallModel = createTreeModel<NodeItem>({
    items: smallItems,
    getId: (item) => item.id,
    getChildren: (item) => item.children,
  });
  const largeModel = createTreeModel<NodeItem>({
    items: largeItems,
    getId: (item) => item.id,
    getChildren: (item) => item.children,
  });

  const smallIds = [...smallModel.nodes.keys()];
  const largeIds = [...largeModel.nodes.keys()];

  const tFilterSmall = measureMs(() => {
    evaluateTreeFilter(
      smallModel,
      "Item",
      (item, q) => item.label.includes(q),
      "hide",
    );
  });
  const tFilterLarge = measureMs(() => {
    evaluateTreeFilter(
      largeModel,
      "Item",
      (item, q) => item.label.includes(q),
      "hide",
    );
  });
  assert.ok(
    tFilterLarge < 50 && tFilterLarge / Math.max(tFilterSmall, 1) < 15,
    `filter scaling: small=${tFilterSmall.toFixed(2)}ms large=${tFilterLarge.toFixed(2)}ms`,
  );

  const tOrderSmall = measureMs(() => {
    orderTreeKeys(smallIds, smallModel, smallIds);
  });
  const tOrderLarge = measureMs(() => {
    orderTreeKeys(largeIds, largeModel, largeIds);
  });
  assert.ok(
    tOrderLarge < 50 && tOrderLarge / Math.max(tOrderSmall, 1) < 15,
    `orderTreeKeys scaling: small=${tOrderSmall.toFixed(2)}ms large=${tOrderLarge.toFixed(2)}ms`,
  );

  const tTopSmall = measureMs(() => {
    topmostDraggedIds(smallModel, smallIds);
  });
  const tTopLarge = measureMs(() => {
    topmostDraggedIds(largeModel, largeIds);
  });
  assert.ok(
    tTopLarge < 50 && tTopLarge / Math.max(tTopSmall, 1) < 15,
    `topmostDraggedIds scaling: small=${tTopSmall.toFixed(2)}ms large=${tTopLarge.toFixed(2)}ms`,
  );

  const smallCheck = createCheckState(smallModel, { cascade: true });
  const largeCheck = createCheckState(largeModel, { cascade: true });
  const tCheckSmall = measureMs(() => {
    smallCheck.setCheckedIds(smallIds);
  });
  const tCheckLarge = measureMs(() => {
    largeCheck.setCheckedIds(largeIds);
  });
  assert.ok(
    tCheckLarge < 50 && tCheckLarge / Math.max(tCheckSmall, 1) < 15,
    `setCheckedIds scaling: small=${tCheckSmall.toFixed(2)}ms large=${tCheckLarge.toFixed(2)}ms`,
  );

  const detachSmallSet = new Set<TreeKey>(smallIds.slice(0, 400));
  const detachLargeSet = new Set<TreeKey>(largeIds.slice(0, 4000));
  const tDetachSmall = measureMs(() => {
    detachNodes(smallModel, detachSmallSet);
  });
  const tDetachLarge = measureMs(() => {
    detachNodes(largeModel, detachLargeSet);
  });
  assert.ok(
    tDetachLarge < 50 && tDetachLarge / Math.max(tDetachSmall, 1) < 15,
    `detachNodes scaling: small=${tDetachSmall.toFixed(2)}ms large=${tDetachLarge.toFixed(2)}ms`,
  );
});
