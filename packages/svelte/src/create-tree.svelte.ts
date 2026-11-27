import { createTreeController } from "@zealakit/treeview-core";
import type {
  TreeController,
  TreeKey,
  TreeOptions,
  TreeRow,
  TreeStoreSync,
} from "@zealakit/treeview-core";

/**
 * Everything a Svelte component needs from a tree: the framework-free
 * controller plus a runes-backed projection of its state (`TV-CT-n`,
 * `TV-ARIA-8`).
 */
export type TreeHandle<T> = {
  readonly controller: TreeController<T>;
  /** Prefix for every row and label DOM id; pass `$props.id()` from a component. */
  readonly treeId: string;
  readonly rows: readonly TreeRow<T>[];
  readonly rowCount: number;
  readonly renamingId: TreeKey | null;
  readonly renameError: string | null;
  readonly focusedId: TreeKey | null;
  readonly expandedIds: readonly TreeKey[];
  readonly selectedIds: readonly TreeKey[];
  readonly checkedIds: readonly TreeKey[];
  readonly sync: (next: TreeStoreSync) => void;
  readonly setItems: (items: readonly T[]) => void;
  readonly destroy: () => void;
};

/**
 * Create a `TreeController` and expose its state as reactive runes. Must be
 * called during component initialisation (or inside another effect context),
 * because `$state` and `$effect` need an owner.
 */
export function createTree<T>(
  options: TreeOptions<T>,
  treeId: string,
): TreeHandle<T> {
  const controller = createTreeController(options);

  let rows = $state.raw<TreeRow<T>[]>([]);
  let rowCount = $state(0);
  let renamingId = $state<TreeKey | null>(null);
  let renameError = $state<string | null>(null);
  let focusedId = $state<TreeKey | null>(null);
  let expandedIds = $state.raw<TreeKey[]>([]);
  let selectedIds = $state.raw<TreeKey[]>([]);
  let checkedIds = $state.raw<TreeKey[]>([]);

  const refresh = (): void => {
    const visible = controller.getVisibleIds();
    const nextRows: TreeRow<T>[] = [];
    for (const id of visible) {
      const row = controller.getRow(id);
      if (row !== null) nextRows.push(row);
    }
    rows = nextRows;
    rowCount = controller.getRowCount();
    renamingId = controller.getRenamingId();
    renameError = controller.getRenameError();
    focusedId = controller.getFocusedId();
    expandedIds = [...controller.getExpandedIds()];
    selectedIds = [...controller.getSelectedIds()];
    checkedIds = [...controller.getCheckedIds()];
  };

  refresh();
  const unsubscribe = controller.subscribe(refresh);

  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    unsubscribe();
    controller.destroy();
  };
  $effect(() => () => destroy());

  return {
    controller,
    treeId,
    get rows() {
      return rows;
    },
    get rowCount() {
      return rowCount;
    },
    get renamingId() {
      return renamingId;
    },
    get renameError() {
      return renameError;
    },
    get focusedId() {
      return focusedId;
    },
    get expandedIds() {
      return expandedIds;
    },
    get selectedIds() {
      return selectedIds;
    },
    get checkedIds() {
      return checkedIds;
    },
    sync: (next) => controller.sync(next),
    setItems: (items) => controller.setItems(items),
    destroy,
  };
}
