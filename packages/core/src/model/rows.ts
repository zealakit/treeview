import { nodeHasChildren } from "./create-tree-model.js";
import { EMPTY_ROW_STATE } from "./types.js";
import type { RowStateSnapshot, TreeModel, TreeRow } from "./types.js";
import type { TreeFlatten } from "./flatten.js";

export type RowAccessor<T> = {
  /** Build (or reuse) the row at a visible index. Returns `null` past the end. */
  readonly getRowAt: (
    index: number,
    snapshot?: RowStateSnapshot,
  ) => TreeRow<T> | null;
  /** Drop every cached row, e.g. after the visible projection is rebuilt. */
  readonly invalidate: () => void;
};

/**
 * Row objects are built on demand and reused while every field is unchanged, so
 * a memoized adapter row can skip work on unrelated state changes (TV-ROW-1).
 */
export function createRowAccessor<T>(
  model: TreeModel<T>,
  flat: TreeFlatten,
  options: { readonly isDisabled?: (item: T) => boolean } = {},
): RowAccessor<T> {
  const cache = new Map<number, TreeRow<T>>();

  const getRowAt = (
    index: number,
    snapshot: RowStateSnapshot = EMPTY_ROW_STATE,
  ): TreeRow<T> | null => {
    const id = flat.visible[index];
    if (id === undefined) return null;
    const node = model.nodes.get(id);
    if (node === undefined) return null;

    const siblings =
      node.parentId === null
        ? model.roots
        : (model.nodes.get(node.parentId)?.children ?? []);
    const position = siblings.indexOf(id);
    const next: TreeRow<T> = {
      id,
      item: node.item,
      index,
      level: node.depth + 1,
      posinset: position < 0 ? 1 : position + 1,
      setsize: siblings.length,
      parentId: node.parentId,
      hasChildren: nodeHasChildren(node),
      expanded: snapshot.expanded.has(id),
      loadState: node.loadState,
      selected: snapshot.selected.has(id),
      checked: snapshot.checked(id),
      disabled: options.isDisabled?.(node.item) ?? false,
      focused: snapshot.focused === id,
      renaming: snapshot.renaming === id,
      dragging: snapshot.dragging === id,
      dropPosition: snapshot.dropPosition(id),
      cut: snapshot.cut.has(id),
      pending: snapshot.pending.has(id),
    };
    const previous = cache.get(index);
    if (previous !== undefined && sameRow(previous, next)) return previous;
    cache.set(index, next);
    return next;
  };

  return {
    getRowAt,
    invalidate: () => cache.clear(),
  };
}

function sameRow<T>(a: TreeRow<T>, b: TreeRow<T>): boolean {
  return (
    a.id === b.id &&
    a.item === b.item &&
    a.index === b.index &&
    a.level === b.level &&
    a.posinset === b.posinset &&
    a.setsize === b.setsize &&
    a.parentId === b.parentId &&
    a.hasChildren === b.hasChildren &&
    a.expanded === b.expanded &&
    a.loadState === b.loadState &&
    a.selected === b.selected &&
    a.checked === b.checked &&
    a.disabled === b.disabled &&
    a.focused === b.focused &&
    a.renaming === b.renaming &&
    a.dragging === b.dragging &&
    a.dropPosition === b.dropPosition &&
    a.cut === b.cut &&
    a.pending === b.pending
  );
}
