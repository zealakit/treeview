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
  return unique.filter(
    (id) =>
      !unique.some((other) => other !== id && isDescendant(model, id, other)),
  );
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

  const parentDepth = parentNode?.depth ?? -1;
  if (context.maxDepth !== undefined && parentDepth + 1 > context.maxDepth) {
    return { ok: false, reason: "max-depth" };
  }

  const moves = ids.map((id, offset) => {
    const node = model.nodes.get(id);
    return {
      id,
      from: {
        parentId: node?.parentId ?? null,
        index: siblingIndex(model, id),
      },
      to: { parentId: target.parentId, index: target.index + offset },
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
    target,
    moves,
    source: "keyboard",
  };
  if (context.canDrop?.(event) === false) {
    return { ok: false, reason: "app-rejected" };
  }
  return { ok: true, event };
}
