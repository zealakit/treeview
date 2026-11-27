import type { Snippet } from "svelte";
import type {
  TreeContextMenuEvent,
  TreeDragConfig,
  TreeController,
  TreeOptions,
  TreeRow,
} from "@zealakit/treeview-core";

/** Props of `<Tree>`: every core option plus the adapter-only hooks. */
export type TreeProps<T> = TreeOptions<T> & {
  readonly treeId?: string | undefined;
  readonly class?: string | undefined;
  readonly children?: Snippet | undefined;
  readonly onController?: ((controller: TreeController<T>) => void) | undefined;
  readonly onContextMenu?: ((event: TreeContextMenuEvent) => void) | undefined;
  readonly draggable?: boolean | TreeDragConfig | undefined;
  readonly "aria-label"?: string | undefined;
  readonly "aria-labelledby"?: string | undefined;
};

/** `<TreeItems>` renders the roots through its `children(row)` snippet. */
export type TreeItemsProps<T> = {
  readonly children: Snippet<[TreeRow<T>]>;
};

/** `<TreeItem>` wraps one row; its children snippet is the row content. */
export type TreeItemProps<T> = {
  readonly row: TreeRow<T>;
  readonly children?: Snippet | undefined;
};

/** Props shared by the presentational parts. */
export type TreePartProps = {
  readonly class?: string | undefined;
  readonly children?: Snippet | undefined;
};

/** Props of `<TreeItemAction>`; the consumer owns the action itself. */
export type TreeItemActionProps = TreePartProps & {
  readonly onclick?: ((event: MouseEvent) => void) | undefined;
};

/** Props of `<TreeEmpty>`; `children` only render when there are no rows. */
export type TreeEmptyProps = TreePartProps;

export type {
  TreeDragConfig,
  TreeDragHandle,
  TreeDropPreview,
} from "@zealakit/treeview-core";
