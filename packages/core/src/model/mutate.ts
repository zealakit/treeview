import { rebuildModel } from "./create-tree-model.js";
import type { TreeFlatten } from "./flatten.js";
import type {
  NodeRecord,
  TreeDataSource,
  TreeKey,
  TreeModel,
} from "./types.js";
import type { TreeStore } from "../store/tree-store.js";
import type { CheckStateStore } from "../check/check.js";

export type AttachChildrenOptions<T> = {
  readonly getId: (item: T) => TreeKey;
  readonly getChildren?:
    | ((item: T) => readonly T[] | null | undefined)
    | undefined;
  readonly hasChildren?: ((item: T) => boolean) | undefined;
};

/**
 * Attach a fresh list of items under `parentId` (or at the root when `null`).
 * Duplicate ids are dropped with one warning; depths are assigned recursively.
 */
export function attachChildren<T>(
  model: TreeModel<T>,
  parentId: TreeKey | null,
  items: readonly T[],
  options: AttachChildrenOptions<T>,
  index?: number,
): TreeKey[] {
  const found = parentId === null ? null : model.nodes.get(parentId);
  if (parentId !== null && found === undefined) return [];
  const parent = found ?? null;
  const baseDepth = parent === null ? 0 : parent.depth + 1;
  const attached: TreeKey[] = [];

  const visit = (
    item: T,
    ownerId: TreeKey | null,
    depth: number,
  ): TreeKey | null => {
    const id = options.getId(item);
    if (model.nodes.has(id)) {
      model.warnOnce(
        `duplicate:${String(id)}`,
        `TreeView: duplicate node id ${JSON.stringify(id)} was ignored (TV-DATA-1).`,
      );
      return null;
    }
    const node: NodeRecord<T> = {
      id,
      item,
      parentId: ownerId,
      children: [],
      depth,
      loadState: "loaded",
    };
    model.nodes.set(id, node);
    const kids = options.getChildren?.(item);
    if (kids === null || kids === undefined) {
      if (
        options.getChildren !== undefined &&
        (options.hasChildren?.(item) ?? true)
      ) {
        node.children = null;
        node.loadState = "unloaded";
      }
      return id;
    }
    const childIds: TreeKey[] = [];
    for (const child of kids) {
      const childId = visit(child, id, depth + 1);
      if (childId !== null) childIds.push(childId);
    }
    node.children = childIds;
    return id;
  };

  for (const item of items) {
    const id = visit(item, parentId, baseDepth);
    if (id !== null) attached.push(id);
  }
  if (attached.length === 0) return attached;

  if (parent === null) {
    const at = index ?? model.roots.length;
    model.roots.splice(at, 0, ...attached);
    return attached;
  }
  if (parent.children === null) parent.children = [];
  const at = index ?? parent.children.length;
  parent.children.splice(at, 0, ...attached);
  parent.loadState = "loaded";
  return attached;
}

/** Every id in the subtrees rooted at `ids`, in tree order. */
export function collectSubtree<T>(
  model: TreeModel<T>,
  ids: Iterable<TreeKey>,
): Set<TreeKey> {
  const collected = new Set<TreeKey>();
  const walk = (id: TreeKey): void => {
    if (collected.has(id)) return;
    const node = model.nodes.get(id);
    if (node === undefined) return;
    collected.add(id);
    if (node.children === null) return;
    for (const child of node.children) walk(child);
  };
  for (const id of ids) walk(id);
  return collected;
}

export function detachNodes<T>(model: TreeModel<T>, ids: Set<TreeKey>): void {
  for (const id of ids) {
    const node = model.nodes.get(id);
    if (node === undefined) continue;
    if (node.parentId === null) {
      model.roots = model.roots.filter((root) => root !== id);
    } else {
      const parent = model.nodes.get(node.parentId);
      if (parent?.children != null) {
        parent.children = parent.children.filter((child) => child !== id);
      }
    }
    model.nodes.delete(id);
  }
}

export type TreeMutationsOptions<T> = {
  readonly model: TreeModel<T>;
  readonly flat: TreeFlatten;
  readonly store: TreeStore<T>;
  readonly check?: CheckStateStore<T> | undefined;
  readonly getId: (item: T) => TreeKey;
  readonly getChildren?:
    | ((item: T) => readonly T[] | null | undefined)
    | undefined;
  readonly hasChildren?: ((item: T) => boolean) | undefined;
  readonly onBeforeRemove?: ((ids: ReadonlySet<TreeKey>) => void) | undefined;
};

export type TreeMutations<T> = {
  readonly insert: (
    parentId: TreeKey | null,
    items: readonly T[],
    index?: number,
  ) => readonly TreeKey[];
  readonly remove: (ids: readonly TreeKey[]) => void;
  readonly update: (id: TreeKey, item: T) => void;
  readonly rebuild: (data: TreeDataSource<T>) => void;
};

/** Structural changes shared by the controller, lazy loading and tests. */
export function createTreeMutations<T>(
  options: TreeMutationsOptions<T>,
): TreeMutations<T> {
  const { model, store, check } = options;

  const insert: TreeMutations<T>["insert"] = (parentId, items, index) => {
    const parent = parentId === null ? null : model.nodes.get(parentId);
    const wasUnloaded = parent?.children === null;
    const attached = attachChildren(model, parentId, items, options, index);
    if (attached.length === 0) return attached;
    if (parent !== null && wasUnloaded && check !== undefined) {
      check.onChildrenLoaded(parent.id);
    }
    store.refresh();
    return attached;
  };

  const remove: TreeMutations<T>["remove"] = (ids) => {
    const removed = collectSubtree(model, ids);
    options.onBeforeRemove?.(removed);
    const focused = store.getFocusedId();
    if (focused !== null && removed.has(focused)) {
      store.setFocused(focusFallback(model, store.flat, removed, focused));
    }
    detachNodes(model, removed);
    check?.forget(removed);
    store.pruneState(removed);
    store.refresh();
  };

  const update: TreeMutations<T>["update"] = (id, item) => {
    const node = model.nodes.get(id);
    if (node === undefined) return;
    node.item = item;
    store.refresh();
  };

  const rebuild: TreeMutations<T>["rebuild"] = (data) => {
    const { removed } = rebuildModel(model, data);
    if (removed.length === 0) {
      store.refresh();
      return;
    }
    const removedSet = new Set(removed);
    check?.forget(removedSet);
    store.pruneState(removedSet);
    store.refresh();
  };

  return { insert, remove, update, rebuild };
}

/**
 * Where focus goes when its node is removed: next visible row, previous visible
 * row, the nearest surviving parent, otherwise `null` (`TV-FOCUS-5`).
 */
export function focusFallback<T>(
  model: TreeModel<T>,
  flat: TreeFlatten,
  removed: ReadonlySet<TreeKey>,
  focused: TreeKey,
): TreeKey | null {
  let lastIndex = -1;
  for (let index = 0; index < flat.visible.length; index += 1) {
    const id = flat.visible[index];
    if (id !== undefined && removed.has(id)) lastIndex = index;
  }
  for (let index = lastIndex + 1; index < flat.visible.length; index += 1) {
    const id = flat.visible[index];
    if (id !== undefined && !removed.has(id)) return id;
  }
  for (let index = flat.visible.length - 1; index >= 0; index -= 1) {
    const id = flat.visible[index];
    if (id !== undefined && !removed.has(id)) return id;
  }
  let parent = model.nodes.get(focused)?.parentId ?? null;
  while (parent !== null) {
    if (!removed.has(parent)) return parent;
    parent = model.nodes.get(parent)?.parentId ?? null;
  }
  return null;
}
