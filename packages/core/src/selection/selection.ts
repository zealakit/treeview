import type { SelectionMode, TreeKey, TreeModel } from "../model/types.js";

export type SelectionKind = "replace" | "toggle" | "range" | "add-range";

export type SelectionContext = {
  readonly mode: SelectionMode;
  readonly visible: readonly TreeKey[];
  readonly anchorId: TreeKey | null;
  readonly isDisabled: (id: TreeKey) => boolean;
};

export type SelectionResult = {
  readonly selected: Set<TreeKey>;
  readonly anchorId: TreeKey | null;
};

/**
 * Pure selection transition. Disabled nodes are never selected; a hidden range
 * anchor falls back to a single replace (`TV-SEL-1..8`).
 */
export function applySelection(
  selected: ReadonlySet<TreeKey>,
  id: TreeKey,
  kind: SelectionKind,
  context: SelectionContext,
): SelectionResult {
  if (context.mode === "none") {
    return { selected: new Set(selected), anchorId: context.anchorId };
  }
  if (context.isDisabled(id)) {
    return { selected: new Set(selected), anchorId: context.anchorId };
  }
  if (context.mode === "single") {
    return { selected: new Set([id]), anchorId: id };
  }

  if (kind === "replace") {
    return { selected: new Set([id]), anchorId: id };
  }
  if (kind === "toggle") {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { selected: next, anchorId: id };
  }

  const anchorId = context.anchorId;
  const anchorIndex =
    anchorId === null ? -1 : context.visible.indexOf(anchorId);
  const targetIndex = context.visible.indexOf(id);
  if (anchorIndex < 0 || targetIndex < 0) {
    return { selected: new Set([id]), anchorId: id };
  }

  const from = Math.min(anchorIndex, targetIndex);
  const to = Math.max(anchorIndex, targetIndex);
  const range: TreeKey[] = [];
  for (let index = from; index <= to; index += 1) {
    const key = context.visible[index];
    if (key !== undefined && !context.isDisabled(key)) range.push(key);
  }
  const next = kind === "range" ? new Set(range) : new Set(selected);
  if (kind === "add-range") for (const key of range) next.add(key);
  return { selected: next, anchorId };
}

export function selectAllIds<T>(
  model: TreeModel<T>,
  isDisabled: (id: TreeKey, item: T) => boolean,
): Set<TreeKey> {
  const next = new Set<TreeKey>();
  for (const node of model.nodes.values()) {
    if (!isDisabled(node.id, node.item)) next.add(node.id);
  }
  return next;
}

/** Drop ids that vanished from the model; keep collapsed ones (`TV-SEL-6`). */
export function pruneSelection<T>(
  selected: ReadonlySet<TreeKey>,
  model: TreeModel<T>,
): Set<TreeKey> {
  const next = new Set<TreeKey>();
  for (const id of selected) {
    if (model.nodes.has(id)) next.add(id);
  }
  return next;
}

/**
 * Order ids the way every emitted array is ordered: visible rows first, then the
 * remaining nodes in tree (DFS) order (`TV-CTRL-3`).
 */
export function orderTreeKeys<T>(
  ids: Iterable<TreeKey>,
  model: TreeModel<T>,
  visible: readonly TreeKey[],
): TreeKey[] {
  const requested = new Set(ids);
  const ordered: TreeKey[] = [];
  const orderedSet = new Set<TreeKey>();
  for (const id of visible) {
    if (requested.has(id) && !orderedSet.has(id)) {
      orderedSet.add(id);
      ordered.push(id);
    }
  }
  if (ordered.length === requested.size) {
    return ordered;
  }

  const treeIndex = new Map<TreeKey, number>();
  let position = 0;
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
    treeIndex.set(id, position);
    position += 1;
    if (node.children === null) continue;
    for (let i = node.children.length - 1; i >= 0; i -= 1) {
      const child = node.children[i];
      if (child !== undefined) stack.push(child);
    }
  }

  const hidden = [...requested].filter((id) => !orderedSet.has(id));
  hidden.sort(
    (a, b) =>
      (treeIndex.get(a) ?? Number.MAX_SAFE_INTEGER) -
      (treeIndex.get(b) ?? Number.MAX_SAFE_INTEGER),
  );
  ordered.push(...hidden);
  return ordered;
}
