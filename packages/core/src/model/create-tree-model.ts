import type {
  NodeRecord,
  TreeDataSource,
  TreeKey,
  TreeModel,
  TreeModelOptions,
} from "./types.js";

/**
 * Build the node index used by every core feature. Flat input is normalized into
 * parent/child links first; unreachable nodes (missing parent, cycle) are then
 * promoted to roots or dropped (`orphans`). Inputs are never mutated.
 */
export function createTreeModel<T>(
  data: TreeDataSource<T>,
  options: TreeModelOptions<T> = {},
): TreeModel<T> {
  const model: TreeModel<T> = {
    nodes: new Map(),
    roots: [],
    warningsShown: new Set(),
    options,
    warnOnce(key, message) {
      if (model.warningsShown.has(key)) return;
      model.warningsShown.add(key);
      (options.warn ?? console.warn)(message);
    },
  };
  build(model, data);
  return model;
}

/**
 * Rebuild the model from new data. Surviving ids keep their `NodeRecord` object
 * (and therefore their load state); vanished ids are reported and removed.
 */
export function rebuildModel<T>(
  model: TreeModel<T>,
  data: TreeDataSource<T>,
): { readonly removed: readonly TreeKey[] } {
  const previous = new Map(model.nodes);
  build(model, data);
  const removed: TreeKey[] = [];
  for (const id of previous.keys()) {
    if (!model.nodes.has(id)) removed.push(id);
  }
  return { removed };
}

export function getNode<T>(
  model: TreeModel<T>,
  id: TreeKey,
): NodeRecord<T> | null {
  return model.nodes.get(id) ?? null;
}

/** `null` children mean an unloaded lazy branch, not an empty container. */
export function nodeHasChildren<T>(node: NodeRecord<T>): boolean {
  return node.children === null || node.children.length > 0;
}

function build<T>(model: TreeModel<T>, data: TreeDataSource<T>): void {
  const nodes = new Map<TreeKey, NodeRecord<T>>();
  const roots: TreeKey[] = [];

  if (data.getChildren !== undefined) {
    buildNested(model, data.items, data.getId, data.getChildren, nodes, roots);
  } else {
    buildFlat(model, data.items, data.getId, data.getParentId, nodes, roots);
  }

  // Preserve the identity of records that survived a rebuild: callers may hold
  // a `NodeRecord` while the data refreshes (TV-DATA-5).
  for (const [id, node] of nodes) {
    const previous = model.nodes.get(id);
    if (previous === undefined) continue;
    previous.item = node.item;
    previous.parentId = node.parentId;
    previous.children = node.children;
    previous.depth = node.depth;
    previous.loadState = node.loadState;
    nodes.set(id, previous);
  }

  model.nodes = nodes;
  model.roots = roots;
  assignDepth(nodes, roots);
}

function buildNested<T>(
  model: TreeModel<T>,
  items: readonly T[],
  getId: (item: T) => TreeKey,
  getChildren: (item: T) => readonly T[] | null | undefined,
  nodes: Map<TreeKey, NodeRecord<T>>,
  roots: TreeKey[],
): void {
  const visit = (
    item: T,
    parentId: TreeKey | null,
    depth: number,
  ): TreeKey | null => {
    const id = getId(item);
    if (nodes.has(id)) {
      model.warnOnce(
        `duplicate:${String(id)}`,
        `TreeView: duplicate node id ${JSON.stringify(id)} was ignored (TV-DATA-1).`,
      );
      return null;
    }
    const node: NodeRecord<T> = {
      id,
      item,
      parentId,
      children: [],
      depth,
      loadState: "loaded",
    };
    nodes.set(id, node);

    const kids = getChildren(item);
    if (kids === null || kids === undefined) {
      const mayHaveChildren = model.options.hasChildren?.(item) ?? true;
      if (mayHaveChildren) {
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
    const id = visit(item, null, 0);
    if (id !== null) roots.push(id);
  }
}

function buildFlat<T>(
  model: TreeModel<T>,
  items: readonly T[],
  getId: (item: T) => TreeKey,
  getParentId: (item: T) => TreeKey | null,
  nodes: Map<TreeKey, NodeRecord<T>>,
  roots: TreeKey[],
): void {
  for (const item of items) {
    const id = getId(item);
    if (nodes.has(id)) {
      model.warnOnce(
        `duplicate:${String(id)}`,
        `TreeView: duplicate node id ${JSON.stringify(id)} was ignored (TV-DATA-1).`,
      );
      continue;
    }
    nodes.set(id, {
      id,
      item,
      parentId: null,
      children: [],
      depth: 0,
      loadState: "loaded",
    });
  }

  for (const item of items) {
    const id = getId(item);
    const node = nodes.get(id);
    if (node === undefined || node.item !== item) continue;
    const parentId = getParentId(item);
    node.parentId = parentId;
    if (parentId === null) {
      roots.push(id);
      continue;
    }
    const parent = nodes.get(parentId);
    if (parent?.children !== null && parent?.children !== undefined) {
      parent.children.push(id);
    }
  }

  const reachable = new Set<TreeKey>();
  const stack = [...roots];
  while (stack.length > 0) {
    const id = stack.pop();
    if (id === undefined || reachable.has(id)) continue;
    reachable.add(id);
    const node = nodes.get(id);
    if (node?.children === null || node?.children === undefined) continue;
    for (const child of node.children) stack.push(child);
  }

  const unreachable = [...nodes.keys()].filter((id) => !reachable.has(id));
  if (unreachable.length === 0) return;

  if (model.options.orphans === "drop") {
    model.warnOnce(
      "orphans:drop",
      `TreeView: dropped ${unreachable.length} node(s) whose parent is missing or part of a cycle (TV-DATA-2).`,
    );
    for (const id of unreachable) nodes.delete(id);
    for (const node of nodes.values()) {
      if (node.children === null) continue;
      node.children = node.children.filter((child) => nodes.has(child));
    }
    return;
  }

  for (const id of unreachable) {
    const node = nodes.get(id);
    if (node === undefined) continue;
    if (node.parentId !== null) {
      const parent = nodes.get(node.parentId);
      if (parent?.children !== null && parent?.children !== undefined) {
        parent.children = parent.children.filter((child) => child !== id);
      }
    }
    node.parentId = null;
    roots.push(id);
  }
}

function assignDepth<T>(
  nodes: Map<TreeKey, NodeRecord<T>>,
  roots: readonly TreeKey[],
): void {
  const walk = (id: TreeKey, level: number, seen: Set<TreeKey>): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const node = nodes.get(id);
    if (node === undefined) return;
    node.depth = level;
    if (node.children === null) return;
    for (const child of node.children) walk(child, level + 1, seen);
  };
  const seen = new Set<TreeKey>();
  for (const root of roots) walk(root, 0, seen);
}
