import { isDescendant } from "../model/find-path.js";
import type { TreeKey, TreeModel } from "../model/types.js";
import type { DropTarget, MoveEvent, MoveResult } from "./types.js";

export type MoveValidationContext<T> = {
  readonly model: TreeModel<T>;
  readonly ids: readonly TreeKey[];
  readonly target: DropTarget;
  readonly maxDepth?: number | undefined;
  readonly pendingIds?: ReadonlySet<TreeKey> | undefined;
  readonly canDrag?: ((item: T) => boolean) | undefined;
  readonly canHaveChildren?: ((item: T) => boolean) | undefined;
  readonly canDrop?: ((event: MoveEvent) => boolean) | undefined;
};

/** Drop ids whose ancestor is also being moved; the ancestor wins. */
export function topmostDraggedIds<T>(
  model: TreeModel<T>,
  ids: readonly TreeKey[],
): TreeKey[] {
  const unique = [...new Set(ids)];
  if (unique.length <= 1) return unique;
  const dragged = new Set(unique);
  const hasDraggedAncestor = new Map<TreeKey, boolean>();

  const checkAncestor = (id: TreeKey): boolean => {
    const cached = hasDraggedAncestor.get(id);
    if (cached !== undefined) return cached;

    const trail: TreeKey[] = [];
    let current = model.nodes.get(id)?.parentId ?? null;
    let found = false;
    const seen = new Set<TreeKey>();

    while (current !== null && !seen.has(current)) {
      const memo = hasDraggedAncestor.get(current);
      if (memo !== undefined) {
        found = memo || dragged.has(current);
        break;
      }
      if (dragged.has(current)) {
        found = true;
        break;
      }
      seen.add(current);
      trail.push(current);
      current = model.nodes.get(current)?.parentId ?? null;
    }

    for (const visited of trail) {
      hasDraggedAncestor.set(visited, found);
    }
    hasDraggedAncestor.set(id, found);
    return found;
  };

  return unique.filter((id) => !checkAncestor(id));
}

function subtreeHeight<T>(model: TreeModel<T>, rootId: TreeKey): number {
  let maxHeight = 0;
  const seen = new Set<TreeKey>();
  const stack: { readonly id: TreeKey; readonly height: number }[] = [
    { id: rootId, height: 0 },
  ];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined || seen.has(current.id)) continue;
    seen.add(current.id);
    if (current.height > maxHeight) maxHeight = current.height;
    const node = model.nodes.get(current.id);
    if (node?.children == null) continue;
    for (const childId of node.children) {
      stack.push({ id: childId, height: current.height + 1 });
    }
  }
  return maxHeight;
}

function siblingIndex<T>(model: TreeModel<T>, id: TreeKey): number {
  const node = model.nodes.get(id);
  if (node === undefined) return -1;
  const siblings =
    node.parentId === null
      ? model.roots
      : (model.nodes.get(node.parentId)?.children ?? []);
  return siblings.indexOf(id);
}

/**
 * Pure validation in the exact Spec §13.4 order; `canDrop` runs only after every
 * core rule passed (`TV-DND-12`).
 */
export function validateMove<T>(context: MoveValidationContext<T>): MoveResult {
  const { model, target } = context;
  const ids = topmostDraggedIds(model, context.ids);
  if (ids.length === 0) return { ok: false, reason: "empty" };

  for (const id of ids) {
    if (!model.nodes.has(id)) return { ok: false, reason: "not-found" };
  }
  if (target.parentId !== null && !model.nodes.has(target.parentId)) {
    return { ok: false, reason: "not-found" };
  }
  const pending = context.pendingIds;
  if (pending !== undefined) {
    for (const id of ids) {
      if (pending.has(id)) return { ok: false, reason: "pending" };
    }
  }

  for (const id of ids) {
    const item = model.nodes.get(id)?.item;
    if (item !== undefined && context.canDrag?.(item) === false) {
      return { ok: false, reason: "not-draggable" };
    }
  }

  if (target.parentId !== null) {
    if (ids.includes(target.parentId))
      return { ok: false, reason: "into-self" };
    for (const id of ids) {
      if (isDescendant(model, target.parentId, id)) {
        return { ok: false, reason: "into-descendant" };
      }
    }
  }

  const parentNode =
    target.parentId === null ? null : model.nodes.get(target.parentId);
  if (parentNode !== null && parentNode !== undefined) {
    if (context.canHaveChildren?.(parentNode.item) === false) {
      return { ok: false, reason: "target-not-container" };
    }
    if (parentNode.children === null) {
      return { ok: false, reason: "target-not-loaded" };
    }
  }

  const targetSiblings =
    target.parentId === null ? model.roots : (parentNode?.children ?? []);
  const clampedIndex = Math.max(
    0,
    Math.min(target.index, targetSiblings.length),
  );

  const parentDepth = parentNode?.depth ?? -1;
  if (context.maxDepth !== undefined) {
    for (const id of ids) {
      if (parentDepth + 1 + subtreeHeight(model, id) > context.maxDepth) {
        return { ok: false, reason: "max-depth" };
      }
    }
  }

  const moves = ids.map((id, offset) => {
    const node = model.nodes.get(id);
    return {
      id,
      from: {
        parentId: node?.parentId ?? null,
        index: siblingIndex(model, id),
      },
      to: { parentId: target.parentId, index: clampedIndex + offset },
    };
  });

  const unchanged = moves.every((move) => {
    if (move.from.parentId !== move.to.parentId) return false;
    if (move.from.index !== move.to.index) return false;
    return true;
  });
  if (unchanged) return { ok: false, reason: "no-change" };

  const event: MoveEvent = {
    ids,
    target: { parentId: target.parentId, index: clampedIndex },
    moves,
    source: "keyboard",
  };
  if (context.canDrop?.(event) === false) {
    return { ok: false, reason: "app-rejected" };
  }
  return { ok: true, event };
}
