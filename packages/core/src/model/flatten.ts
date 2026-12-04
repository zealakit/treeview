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
  const seen = new Set<TreeKey>();
  const stack: TreeKey[] = [];
  for (let i = model.roots.length - 1; i >= 0; i -= 1) {
    const root = model.roots[i];
    if (root !== undefined) stack.push(root);
  }
  while (stack.length > 0) {
    const id = stack.pop();
    if (id === undefined || seen.has(id)) continue;
    seen.add(id);
    const node = model.nodes.get(id);
    if (node === undefined) continue;
    if (visibleIds !== null && !visibleIds.has(id)) continue;
    visible.push(id);
    if (!expanded.has(id) || node.children === null) continue;
    for (let i = node.children.length - 1; i >= 0; i -= 1) {
      const child = node.children[i];
      if (child !== undefined) stack.push(child);
    }
  }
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
      flat.dirtyFrom = index + 1;
      return index;
    }
  }
  flat.dirtyFrom = flat.visible.length;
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
  flat.dirtyFrom = flat.visible.length;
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
  flat.dirtyFrom = flat.visible.length;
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
  const seen = new Set<TreeKey>();
  const stack: TreeKey[] = [];
  for (let i = children.length - 1; i >= 0; i -= 1) {
    const child = children[i];
    if (child !== undefined) stack.push(child);
  }
  while (stack.length > 0) {
    const id = stack.pop();
    if (id === undefined || seen.has(id)) continue;
    seen.add(id);
    const node = model.nodes.get(id);
    if (node === undefined) continue;
    if (flatVisible !== null && !flatVisible.has(id)) continue;
    collected.push(id);
    if (!expanded.has(id) || node.children === null) continue;
    for (let i = node.children.length - 1; i >= 0; i -= 1) {
      const child = node.children[i];
      if (child !== undefined) stack.push(child);
    }
  }
  return collected;
}

export { nodeHasChildren };
