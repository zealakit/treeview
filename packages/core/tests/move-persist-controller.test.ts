import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createTreeController,
  parseSnapshot,
  projectDepthDrop,
} from "../dist/index.js";
import type { TreeKey } from "../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
  readonly lazy?: boolean;
  readonly disabled?: boolean;
  readonly container?: boolean;
};

const LEAF = (id: string): Item => ({ id, label: id.toUpperCase() });

const ITEMS: readonly Item[] = [
  {
    id: "a",
    label: "A",
    children: [LEAF("a1"), { id: "a2", label: "A2", children: [LEAF("a2x")] }],
  },
  { id: "b", label: "B", children: [LEAF("b1")] },
];

const makeController = (overrides: Record<string, unknown> = {}) =>
  createTreeController<Item>({
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
    defaultExpanded: ["a"],
    ...overrides,
  });

test("[TV-DND-12] validateMove checks every rule in order", () => {
  const controller = makeController({
    canDrag: (item: Item) => item.id !== "a1",
  });
  const target = (parentId: TreeKey | null, index = 0) => ({ parentId, index });

  assert.equal(controller.validateMove([], target("b")).ok, false);
  assert.deepEqual(controller.validateMove([], target("b")), {
    ok: false,
    reason: "empty",
  });
  assert.deepEqual(controller.validateMove(["nope"], target("b")), {
    ok: false,
    reason: "not-found",
  });
  assert.deepEqual(controller.validateMove(["a1"], target("b")), {
    ok: false,
    reason: "not-draggable",
  });
  assert.deepEqual(controller.validateMove(["a"], target("a")), {
    ok: false,
    reason: "into-self",
  });
  assert.deepEqual(controller.validateMove(["a"], target("a2x")), {
    ok: false,
    reason: "into-descendant",
  });
  assert.deepEqual(controller.validateMove(["a2"], target("a", 1)), {
    ok: false,
    reason: "no-change",
  });

  const rejecting = makeController({
    canDrop: () => false,
  });
  assert.deepEqual(rejecting.validateMove(["a1"], target("a", 1)), {
    ok: false,
    reason: "app-rejected",
  });
  assert.deepEqual(rejecting.validateMove(["a"], target("a")), {
    ok: false,
    reason: "into-self",
  });

  const lazyItems: readonly Item[] = [
    LEAF("x"),
    { id: "lazy", label: "Lazy", lazy: true },
  ];
  const lazyController = createTreeController<Item>({
    items: lazyItems,
    getId: (item) => item.id,
    getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
  });
  assert.deepEqual(
    lazyController.validateMove(["x"], { parentId: "lazy", index: 0 }),
    { ok: false, reason: "target-not-loaded" },
  );

  const depthController = makeController({ maxDepth: 1 });
  assert.deepEqual(
    depthController.validateMove(["b1"], { parentId: "a2", index: 0 }),
    { ok: false, reason: "max-depth" },
  );
});

test("[TV-DND-12] random valid moves never create a cycle", () => {
  const controller = makeController();
  const ids = ["a", "a1", "a2", "a2x", "b", "b1"];
  let seed = 0x51_37;
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let step = 0; step < 200; step += 1) {
    const id = ids[Math.floor(random() * ids.length)];
    const parent = ids[Math.floor(random() * ids.length)];
    if (id === undefined || parent === undefined) continue;
    const result = controller.validateMove([id], {
      parentId: parent,
      index: 0,
    });
    if (!result.ok) continue;
    const applied = controller.move([id], { parentId: parent, index: 0 });
    void applied;
    for (const key of ids) {
      const seen = new Set<TreeKey>();
      let current: TreeKey | null = key;
      while (current !== null) {
        if (seen.has(current)) {
          assert.fail(`cycle detected at ${String(key)}`);
        }
        seen.add(current);
        current = controller.getParentId(current);
      }
    }
  }
});

test("[TV-DND-10][TV-DND-11] depth projection table, LTR/RTL and maxDepth", () => {
  assert.deepEqual(projectDepthDrop({ baseDepth: 2, dx: 0 }), {
    depth: 2,
    valid: true,
  });
  assert.deepEqual(projectDepthDrop({ baseDepth: 2, dx: 16 }), {
    depth: 3,
    valid: true,
  });
  assert.deepEqual(projectDepthDrop({ baseDepth: 2, dx: -16 }), {
    depth: 1,
    valid: true,
  });
  assert.deepEqual(projectDepthDrop({ baseDepth: 2, dx: 16, dir: "rtl" }), {
    depth: 1,
    valid: true,
  });
  assert.deepEqual(projectDepthDrop({ baseDepth: 0, dx: -16 }), {
    depth: 0,
    valid: false,
  });
  assert.deepEqual(projectDepthDrop({ baseDepth: 2, dx: 32, maxDepth: 2 }), {
    depth: 2,
    valid: false,
  });
});

test("[TV-DND-16..19] optimistic move, success, revert on false, throw and reject", async () => {
  const events: unknown[] = [];
  const controller = makeController({
    onMove: (event: unknown) => {
      events.push(event);
    },
  });
  const result = await controller.move(["a1"], { parentId: "b", index: 0 });
  assert.equal(result.ok, true);
  assert.deepEqual(controller.model.nodes.get("b")?.children, ["a1", "b1"]);
  assert.equal(controller.model.nodes.get("a1")?.parentId, "b");
  assert.equal(events.length, 1);

  for (const onMove of [
    () => false,
    () => {
      throw new Error("nope");
    },
    () => Promise.reject(new Error("async")),
  ]) {
    const rejecting = makeController({ onMove });
    const before = [...(rejecting.model.nodes.get("b")?.children ?? [])];
    const outcome = await rejecting.move(["a1"], { parentId: "b", index: 0 });
    assert.equal(outcome.ok, false);
    assert.deepEqual(rejecting.model.nodes.get("b")?.children, before);
    assert.equal(rejecting.model.nodes.get("a1")?.parentId, "a");
  }
});

test("[TV-DND-18] overlapping moves are blocked while pending", async () => {
  let release: (() => void) | undefined;
  const controller = makeController({
    onMove: () =>
      new Promise<boolean>((resolve) => {
        release = () => resolve(true);
      }),
  });
  const first = controller.move(["a1"], { parentId: "b", index: 0 });
  const second = controller.validateMove(["a1"], { parentId: "b", index: 0 });
  assert.deepEqual(second, { ok: false, reason: "pending" });
  release?.();
  await first;
  assert.deepEqual(controller.getMovePendingIds(), []);
});

test("[TV-DND-20..22] keyboard cut, paste inside/after and clearCut", async () => {
  const controller = makeController();
  controller.setFocused("a1");
  controller.cut();
  assert.deepEqual(controller.getCutIds(), ["a1"]);
  const inside = await controller.paste("b");
  assert.equal(inside.ok, true);
  assert.deepEqual(controller.model.nodes.get("b")?.children, ["b1", "a1"]);
  assert.deepEqual(controller.getCutIds(), []);

  controller.cut(["a2"]);
  const after = await controller.paste("b1");
  assert.equal(after.ok, true);
  assert.deepEqual(controller.model.nodes.get("b")?.children, [
    "b1",
    "a2",
    "a1",
  ]);

  controller.cut(["a2"]);
  controller.clearCut();
  assert.deepEqual(controller.getCutIds(), []);
  assert.deepEqual(await controller.paste("b"), { ok: false, reason: "empty" });
});

test("[TV-PERSIST-1..5][NS10] hostile snapshots are rejected or sanitized", () => {
  const hostile = JSON.parse(
    '{"v":1,"expanded":["__proto__","constructor","prototype","a"],"__proto__":{"polluted":1}}',
  );
  const plan = parseSnapshot(hostile);
  assert.equal(plan.ok, true);
  assert.equal(({} as { polluted?: number }).polluted, undefined);
  assert.deepEqual(plan.snapshot?.expanded, ["a"]);
  assert.ok(plan.errors.length >= 3);

  assert.equal(parseSnapshot("nope").ok, false);
  assert.equal(parseSnapshot(null).ok, false);
  assert.equal(parseSnapshot({ v: 2 }).ok, false);
  assert.equal(
    parseSnapshot({ v: 1, expanded: [Number.NaN] }).snapshot?.expanded.length,
    0,
  );
  assert.equal(
    parseSnapshot({ v: 1, expanded: [{}] }).snapshot?.expanded.length,
    0,
  );
  assert.equal(
    parseSnapshot({ v: 1, expanded: [`${"x".repeat(300)}`] }).snapshot?.expanded
      .length,
    0,
  );
  const capped = parseSnapshot({
    v: 1,
    expanded: Array.from({ length: 10_050 }, (_, index) => index),
  });
  assert.equal(capped.snapshot?.expanded.length, 10_000);
  assert.ok(capped.errors.length > 0);
});

test("[TV-PERSIST-3] restore applies expanded, selected, checked and focus", async () => {
  const controller = makeController();
  const plan = await controller.restore({
    v: 1,
    expanded: ["a", "a2"],
    selected: ["a1"],
    checked: ["a2x"],
    focused: "a2x",
    cut: ["a1"],
  });
  assert.equal(plan.ok, true);
  assert.deepEqual(controller.getExpandedIds(), ["a", "a2"]);
  assert.deepEqual(controller.getSelectedIds(), ["a1"]);
  assert.equal(controller.getCheckState("a2x"), "checked");
  assert.equal(controller.getFocusedId(), "a2x");
  assert.deepEqual(controller.getCutIds(), ["a1"]);
});

test("[TV-ROW-1] getVersion increments on state changes and stays put on no-ops", () => {
  const controller = makeController();
  const start = controller.getVersion();
  controller.expand("a1");
  controller.expand("b1");
  assert.equal(controller.getVersion(), start);
  controller.expand("b");
  assert.equal(controller.getVersion(), start + 1);
  controller.select("a1");
  assert.equal(controller.getVersion(), start + 2);
  const afterSelect = controller.getVersion();
  controller.select("a1");
  assert.equal(controller.getVersion(), afterSelect);
});

test("[TV-PERSIST-3] restore loads saved lazy branches concurrently up to loadConcurrency", async () => {
  type LazyItem = {
    readonly id: string;
    readonly label: string;
    readonly lazy?: boolean;
    readonly children?: readonly LazyItem[];
  };
  const lazyItems: readonly LazyItem[] = [
    { id: "l1", label: "L1", lazy: true },
    { id: "l2", label: "L2", lazy: true },
    { id: "l3", label: "L3", lazy: true },
    { id: "l4", label: "L4", lazy: true },
    { id: "l5", label: "L5", lazy: true },
  ];
  let active = 0;
  let peak = 0;
  const releases: (() => void)[] = [];
  const controller = createTreeController<LazyItem>({
    items: lazyItems,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
    loadChildren: (id) =>
      new Promise((resolve) => {
        active += 1;
        peak = Math.max(peak, active);
        releases.push(() => {
          active -= 1;
          resolve([{ id: `${id}-child`, label: "child" }]);
        });
      }),
    loadConcurrency: 3,
  });

  const restored = controller.restore({
    v: 1,
    expanded: ["l1", "l2", "l3", "l4", "l5"],
    selected: [],
    checked: [],
    focused: null,
    cut: [],
  });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.ok(peak > 1, `expected concurrent loads, peak ${peak}`);
  assert.ok(peak <= 3, `expected at most 3 concurrent loads, peak ${peak}`);
  for (;;) {
    const batch = releases.splice(0, 3);
    if (batch.length === 0) break;
    for (const release of batch) release();
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  await restored;
  assert.equal(peak, 3);
});
