import { nodeHasChildren } from "./create-tree-model.js";
import type { TreeKey, TreeModel } from "./types.js";

/**
 * The flat visible-row projection. `visible` is the model's single ordering
 * source; `indexOf` caches positions and is valid from `dirtyFrom` onward.
 */
export type TreeFlatten = {
  visible: TreeKey[];
  indexOf: Map<TreeKey, number>;
  dirtyFrom: number;
  /** Hide-mode filter projection; `null` keeps every model node visible. */
  visibleIds: ReadonlySet<TreeKey> | null;
};

export function createFlatten(): TreeFlatten {
  return {
    visible: [],
    indexOf: new Map(),
    dirtyFrom: 0,
    visibleIds: null,
  };
}

/** Pure reference implementation used by rebuilds and property tests. */
export function fullRecomputeVisible<T>(
  model: TreeModel<T>,
  expanded: ReadonlySet<TreeKey>,
  visibleIds: ReadonlySet<TreeKey> | null = null,
): TreeKey[] {
  const visible: TreeKey[] = [];
  const walk = (id: TreeKey, seen: Set<TreeKey>): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const node = model.nodes.get(id);
    if (node === undefined) return;
    if (visibleIds !== null && !visibleIds.has(id)) return;
    visible.push(id);
    if (!expanded.has(id) || node.children === null) return;
    for (const child of node.children) walk(child, seen);
  };
  const seen = new Set<TreeKey>();
  for (const root of model.roots) walk(root, seen);
  return visible;
}

export function rebuildVisible<T>(
  model: TreeModel<T>,
  expanded: ReadonlySet<TreeKey>,
  flat: TreeFlatten,
): void {
  flat.visible = fullRecomputeVisible(model, expanded, flat.visibleIds);
  flat.indexOf.clear();
  for (const [index, id] of flat.visible.entries()) flat.indexOf.set(id, index);
  flat.dirtyFrom = flat.visible.length;
}

/**
 * Resolve the exact position of `id`, repairing only the entries at or after
 * `dirtyFrom`. Returns `-1` when the node is hidden.
 */
export function getIndex<T>(
  model: TreeModel<T>,
  flat: TreeFlatten,
  id: TreeKey,
): number {
  const cached = flat.indexOf.get(id);
  if (
    cached !== undefined &&
    cached < flat.dirtyFrom &&
    flat.visible[cached] === id
  ) {
    return cached;
  }
  for (let index = flat.dirtyFrom; index < flat.visible.length; index += 1) {
    const key = flat.visible[index];
    if (key === undefined) continue;
    flat.indexOf.set(key, index);
    if (key === id) {
      flat.dirtyFrom = Math.min(flat.dirtyFrom, index);
      return index;
    }
  }
  void model;
  return -1;
}

/** Insert the newly revealed subtree right after `id` (TV-FLAT-2). */
export function spliceExpand<T>(
  model: TreeModel<T>,
  expanded: ReadonlySet<TreeKey>,
  id: TreeKey,
  flat: TreeFlatten,
): void {
  const index = getIndex(model, flat, id);
  if (index < 0) return;
  const node = model.nodes.get(id);
  if (node === undefined) return;
  const inserted = collectVisibleChildren(
    model,
    expanded,
    node.children,
    flat.visibleIds,
  );
  if (inserted.length === 0) return;
  flat.visible.splice(index + 1, 0, ...inserted);
  reindex(flat, index + 1);
  flat.dirtyFrom = Math.min(flat.dirtyFrom, index + 1);
}

/** Remove every visible descendant of `id` (TV-FLAT-2). */
export function spliceCollapse<T>(
  model: TreeModel<T>,
  id: TreeKey,
  flat: TreeFlatten,
): void {
  const index = getIndex(model, flat, id);
  if (index < 0) return;
  const node = model.nodes.get(id);
  if (node === undefined) return;
  const parentDepth = node.depth;
  let end = index + 1;
  while (end < flat.visible.length) {
    const nextId = flat.visible[end];
    if (nextId === undefined) break;
    const next = model.nodes.get(nextId);
    if (next === undefined || next.depth <= parentDepth) break;
    end += 1;
  }
  if (end === index + 1) return;
  const removed = flat.visible.splice(index + 1, end - index - 1);
  for (const removedId of removed) flat.indexOf.delete(removedId);
  reindex(flat, index + 1);
  flat.dirtyFrom = Math.min(flat.dirtyFrom, index + 1);
}

/** Rewrite the cached indexes from `from` to the end after a splice. */
export function reindex(flat: TreeFlatten, from: number): void {
  for (let index = Math.max(0, from); index < flat.visible.length; index += 1) {
    const key = flat.visible[index];
    if (key !== undefined) flat.indexOf.set(key, index);
  }
}

function collectVisibleChildren<T>(
  model: TreeModel<T>,
  expanded: ReadonlySet<TreeKey>,
  children: readonly TreeKey[] | null,
  flatVisible: ReadonlySet<TreeKey> | null = null,
): TreeKey[] {
  if (children === null) return [];
  const collected: TreeKey[] = [];
  const walk = (id: TreeKey, seen: Set<TreeKey>): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const node = model.nodes.get(id);
    if (node === undefined) return;
    if (flatVisible !== null && !flatVisible.has(id)) return;
    collected.push(id);
    if (!expanded.has(id) || node.children === null) return;
    for (const child of node.children) walk(child, seen);
  };
  const seen = new Set<TreeKey>();
  for (const child of children) walk(child, seen);
  return collected;
}

export { nodeHasChildren };
