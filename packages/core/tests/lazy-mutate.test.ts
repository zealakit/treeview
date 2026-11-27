import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createCheckState,
  createFlatten,
  createLazyLoader,
  createTreeMutations,
  createTreeModel,
  createTreeStore,
} from "../dist/index.js";
import type { CheckState, TreeKey } from "../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
  readonly lazy?: boolean;
};

const LEAF = (id: string): Item => ({ id, label: id.toUpperCase() });

const ITEMS: readonly Item[] = [
  { id: "a", label: "A", children: [LEAF("a1")] },
  { id: "lazy", label: "Lazy", lazy: true },
  { id: "b", label: "B" },
];

const data = (items: readonly Item[] = ITEMS) => ({
  items,
  getId: (item: Item) => item.id,
  getChildren: (item: Item) =>
    item.lazy === true ? null : (item.children ?? []),
});

const build = (
  loadChildren?: (
    id: TreeKey,
    item: Item,
    signal: AbortSignal,
  ) => Promise<readonly Item[]>,
) => {
  const model = createTreeModel(data(), { warn: () => undefined });
  const flat = createFlatten();
  const store = createTreeStore(model, flat, { defaultExpanded: ["a"] });
  const check = createCheckState(model, {});
  const announcements: string[] = [];
  const errors: [TreeKey, unknown][] = [];
  const loader = createLazyLoader(model, flat, store, {
    ...data(),
    loadChildren: loadChildren ?? (async () => [LEAF("l1"), LEAF("l2")]),
    check,
    announce: (message) => announcements.push(message),
    onLoadError: (id, error) => errors.push([id, error]),
    getLabel: (item) => item.label,
    loadingAnnounceDelay: 0,
  });
  const mutations = createTreeMutations({
    model,
    flat,
    store,
    check,
    ...data(),
    onBeforeRemove: (ids) => loader.abortFor(ids),
  });
  return {
    model,
    flat,
    store,
    check,
    loader,
    mutations,
    announcements,
    errors,
  };
};

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("[TV-LAZY-1][TV-E-1] expanding an unloaded node twice loads once", async () => {
  const calls: TreeKey[] = [];
  let release: (() => void) | undefined;
  const env = build(
    (id) =>
      new Promise((resolve) => {
        calls.push(id);
        release = () => resolve([LEAF("l1")]);
      }),
  );
  env.loader.expand("lazy");
  env.loader.expand("lazy");
  assert.equal(calls.length, 1);
  assert.equal(env.store.isExpanded("lazy"), true);
  release?.();
  await flush();
  assert.equal(env.model.nodes.get("lazy")?.loadState, "loaded");
  assert.equal(env.model.nodes.get("lazy")?.children?.length, 1);
});

test("[TV-LAZY-2][TV-CHK-6] resolved children inherit the parent check state", async () => {
  const env = build(async () => [LEAF("l1"), LEAF("l2")]);
  env.check.toggleCheck("lazy");
  env.loader.expand("lazy");
  await flush();
  assert.equal(env.check.getCheckState("l1"), "checked");
  assert.equal(env.check.getCheckState("l2"), "checked");
  assert.equal(env.check.getCheckState("lazy"), "checked");
  assert.equal(env.flat.visible.includes("l1"), true);
});

test("[TV-LAZY-3] reject collapses, announces, reports and retries", async () => {
  let attempts = 0;
  const env = build(async () => {
    attempts += 1;
    throw new Error("offline");
  });
  env.loader.expand("lazy");
  await flush();
  assert.equal(env.model.nodes.get("lazy")?.loadState, "error");
  assert.equal(env.store.isExpanded("lazy"), false);
  assert.equal(env.announcements.at(-1), "Could not load Lazy. offline");
  assert.equal(env.errors.length, 1);
  env.loader.expand("lazy");
  await flush();
  assert.equal(attempts, 2);
});

test("[TV-LAZY-4][TV-E-2] collapsing while loading aborts and drops the late result", async () => {
  let resolveLoad: ((items: readonly Item[]) => void) | undefined;
  let aborted = false;
  const env = build(
    (_id, _item, signal) =>
      new Promise((resolve) => {
        signal.addEventListener("abort", () => {
          aborted = true;
        });
        resolveLoad = resolve;
      }),
  );
  env.loader.expand("lazy");
  assert.equal(env.model.nodes.get("lazy")?.loadState, "loading");
  env.loader.collapse("lazy");
  assert.equal(aborted, true);
  assert.equal(env.model.nodes.get("lazy")?.loadState, "unloaded");
  resolveLoad?.([LEAF("l1")]);
  await flush();
  assert.equal(env.model.nodes.get("lazy")?.children?.length ?? 0, 0);
});

test("[TV-LAZY-5][TV-E-3] removing a loading node aborts its request", async () => {
  let aborted = false;
  let resolveLoad: ((items: readonly Item[]) => void) | undefined;
  const env = build(
    (_id, _item, signal) =>
      new Promise((resolve) => {
        signal.addEventListener("abort", () => {
          aborted = true;
        });
        resolveLoad = resolve;
      }),
  );
  env.loader.expand("lazy");
  env.mutations.remove(["lazy"]);
  assert.equal(aborted, true);
  assert.equal(env.model.nodes.has("lazy"), false);
  resolveLoad?.([LEAF("l1")]);
  await flush();
  assert.equal(env.model.nodes.has("l1"), false);
});

test("[TV-LAZY-6] duplicate returned ids warn once and are dropped", async () => {
  const warnings: string[] = [];
  const model = createTreeModel(data(), {
    warn: (message) => warnings.push(message),
  });
  const flat = createFlatten();
  const store = createTreeStore(model, flat, { defaultExpanded: ["a"] });
  const loader = createLazyLoader(model, flat, store, {
    ...data(),
    loadChildren: async () => [LEAF("a1")],
    loadingAnnounceDelay: 0,
  });
  loader.expand("lazy");
  await flush();
  assert.equal(model.nodes.get("a1")?.parentId, "a");
  assert.equal(warnings.length, 1);
});

test("[TV-LAZY-7] reload replaces children and keeps surviving state", async () => {
  let call = 0;
  const env = build(async () => {
    call += 1;
    return call === 1 ? [LEAF("l1")] : [LEAF("l1"), LEAF("l2")];
  });
  env.loader.expand("lazy");
  await flush();
  env.store.setFocused("l1");
  env.store.select("l1");
  env.check.toggleCheck("l1");
  await env.loader.reload("lazy");
  await flush();
  assert.equal(env.model.nodes.get("lazy")?.loadState, "loaded");
  assert.equal(env.model.nodes.get("lazy")?.children?.length, 2);
  assert.equal(env.store.isExpanded("lazy"), true);
  assert.deepEqual(env.store.getSelectedIds(), ["l1"]);
  assert.equal(env.check.getCheckState("l1"), "checked");
});

test("[TV-LAZY-8] the loading announcement waits for the delay and is cleared on settle", async () => {
  const announcements: string[] = [];
  const slowModel = createTreeModel(data(), { warn: () => undefined });
  const slowFlat = createFlatten();
  const slowStore = createTreeStore(slowModel, slowFlat, {});
  const slow = createLazyLoader(slowModel, slowFlat, slowStore, {
    ...data(),
    loadChildren: () =>
      new Promise((resolve) => setTimeout(() => resolve([LEAF("l1")]), 80)),
    announce: (message) => announcements.push(message),
    getLabel: (item) => item.label,
    loadingAnnounceDelay: 50,
  });
  slow.expand("lazy");
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal(announcements.includes("Loading Lazy"), false);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(announcements.includes("Loading Lazy"), true);
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(slowModel.nodes.get("lazy")?.loadState, "loaded");

  const quickAnnouncements: string[] = [];
  const quickModel = createTreeModel(data(), { warn: () => undefined });
  const quickFlat = createFlatten();
  const quickStore = createTreeStore(quickModel, quickFlat, {});
  const quick = createLazyLoader(quickModel, quickFlat, quickStore, {
    ...data(),
    loadChildren: async () => [LEAF("l1")],
    announce: (message) => quickAnnouncements.push(message),
    getLabel: (item) => item.label,
    loadingAnnounceDelay: 50,
  });
  quick.expand("lazy");
  await new Promise((resolve) => setTimeout(resolve, 70));
  assert.equal(quickAnnouncements.includes("Loading Lazy"), false);
  slow.destroy();
  quick.destroy();
});

test("[TV-EXP-5] expandSiblings loads unloaded siblings with a concurrency cap", async () => {
  const siblingItems: readonly Item[] = [
    {
      id: "p",
      label: "P",
      children: [
        LEAF("s1"),
        { id: "s2", label: "S2", lazy: true },
        { id: "s3", label: "S3", lazy: true },
        { id: "s4", label: "S4", lazy: true },
        { id: "s5", label: "S5", lazy: true },
      ],
    },
  ];
  const model = createTreeModel(data(siblingItems), { warn: () => undefined });
  const flat = createFlatten();
  const store = createTreeStore(model, flat, { defaultExpanded: ["p"] });
  let active = 0;
  let peak = 0;
  const loader = createLazyLoader(model, flat, store, {
    ...data(siblingItems),
    loadChildren: async (id) => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 10));
      active -= 1;
      return [{ id: `${String(id)}-child`, label: "child" }];
    },
    loadingAnnounceDelay: 0,
    loadConcurrency: 4,
  });
  loader.expand("s2");
  loader.expandSiblings("s2");
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.ok(peak <= 4, `peak ${peak}`);
  for (const id of ["s2", "s3", "s4", "s5"]) {
    assert.equal(model.nodes.get(id)?.loadState, "loaded", String(id));
  }
});

test("[TV-FOCUS-5][TV-E-5..6] mutations insert, remove, update and rebuild", () => {
  const env = build();
  env.store.setFocused("a1");
  env.store.select("a1", "replace");
  env.mutations.remove(["a"]);
  assert.equal(env.model.nodes.has("a"), false);
  assert.equal(env.store.getFocusedId(), "lazy");
  assert.deepEqual(env.store.getSelectedIds(), []);
  assert.deepEqual(env.store.getExpandedIds(), []);

  env.mutations.insert(null, [LEAF("root")]);
  assert.equal(env.model.roots.includes("root"), true);
  env.mutations.update("b", { id: "b", label: "B2" });
  assert.equal(env.model.nodes.get("b")?.item.label, "B2");
  env.mutations.rebuild(data());
  assert.deepEqual([...env.model.nodes.keys()].sort(), [
    "a",
    "a1",
    "b",
    "lazy",
  ]);
});

test("[TV-LAZY-2] revealNode loads every unloaded ancestor", async () => {
  const env = build(async () => [LEAF("l1")]);
  env.loader.expand("lazy");
  await flush();
  const revealed = await env.loader.revealNode("l1");
  assert.equal(revealed, true);
  assert.equal(env.store.isExpanded("lazy"), true);
  assert.equal(env.flat.visible.includes("l1"), true);
});

test("[TV-CHK-10] checked export survives unknown ids", () => {
  const env = build();
  const state: CheckState = env.check.getCheckState("nope");
  assert.equal(state, "unchecked");
});
