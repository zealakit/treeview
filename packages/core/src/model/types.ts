/** A stable identifier for a tree node. `1` and `"1"` are different keys. */
export type TreeKey = string | number;

export type LoadState = "loaded" | "unloaded" | "loading" | "error";

export type CheckState = "checked" | "unchecked" | "indeterminate";

export type CheckStrategy = "all" | "leaves" | "parents";

export type SelectionMode = "none" | "single" | "multiple";

/** Layout direction of the tree diagram. */
export type TreeOrientation = "vertical" | "horizontal";

/** Optional virtualized row projection. */
export type TreeVirtualizeOptions = {
  readonly estimateRowHeight: number;
  readonly overscan?: number | undefined;
};

export type TreeVirtualRange = {
  readonly start: number;
  readonly end: number;
  readonly offsetTop: number;
  readonly totalSize: number;
};

export type DropPosition = "before" | "after" | "inside";

/**
 * Flat input (`getParentId`) or nested input (`getChildren`). Exactly one of the
 * two accessors is present; TypeScript rejects both (`TV-DATA-1`).
 */
export type TreeDataSource<T> =
  | {
      readonly items: readonly T[];
      readonly getId: (item: T) => TreeKey;
      readonly getParentId: (item: T) => TreeKey | null;
      readonly getChildren?: never;
    }
  | {
      readonly items: readonly T[];
      readonly getId: (item: T) => TreeKey;
      readonly getChildren: (item: T) => readonly T[] | null | undefined;
      readonly getParentId?: never;
    };

export type TreeItemAccessors<T> = {
  readonly getTextValue: (item: T) => string;
  readonly hasChildren?: (item: T) => boolean;
  readonly canHaveChildren?: (item: T) => boolean;
  readonly isDisabled?: (item: T) => boolean;
  readonly canDrag?: (item: T) => boolean;
  readonly canRename?: (item: T) => boolean;
};

export type NodeRecord<T> = {
  readonly id: TreeKey;
  item: T;
  parentId: TreeKey | null;
  /** `null` = unloaded lazy branch; `[]` = loaded leaf or empty container. */
  children: TreeKey[] | null;
  /** 0-based internal depth; `aria-level` is `depth + 1`. */
  depth: number;
  loadState: LoadState;
};

/** Options shared by model construction and rebuild. */
export type TreeModelOptions<T> = {
  /** How unreachable nodes (missing parent, cycle) are handled. Default `"root"`. */
  readonly orphans?: "root" | "drop";
  /** Nested data: whether a `null` children result hides a lazy branch. */
  readonly hasChildren?: (item: T) => boolean;
  /** Receives development warnings; defaults to `console.warn`. */
  readonly warn?: (message: string) => void;
};

export type TreeModel<T> = {
  nodes: Map<TreeKey, NodeRecord<T>>;
  roots: TreeKey[];
  readonly warningsShown: Set<string>;
  readonly options: TreeModelOptions<T>;
  /** Warn once per model instance and per distinct message key. */
  warnOnce: (key: string, message: string) => void;
};

/**
 * Per-row state the row builder reads. Controllers fill it from their stores;
 * tests can pass empty collections.
 */
export type RowStateSnapshot = {
  readonly expanded: ReadonlySet<TreeKey>;
  readonly selected: ReadonlySet<TreeKey>;
  readonly checked: (id: TreeKey) => CheckState;
  readonly focused: TreeKey | null;
  readonly renaming: TreeKey | null;
  readonly dragging: TreeKey | null;
  readonly dropPosition: (id: TreeKey) => DropPosition | null;
  readonly cut: ReadonlySet<TreeKey>;
  readonly pending: ReadonlySet<TreeKey>;
};

export type TreeRow<T> = {
  readonly id: TreeKey;
  readonly item: T;
  readonly index: number;
  readonly level: number;
  readonly posinset: number;
  readonly setsize: number;
  readonly parentId: TreeKey | null;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
  readonly loadState: LoadState;
  readonly selected: boolean;
  readonly checked: CheckState;
  readonly disabled: boolean;
  readonly focused: boolean;
  readonly renaming: boolean;
  readonly dragging: boolean;
  readonly dropPosition: DropPosition | null;
  readonly cut: boolean;
  readonly pending: boolean;
};

export const EMPTY_ROW_STATE: RowStateSnapshot = {
  expanded: new Set(),
  selected: new Set(),
  checked: () => "unchecked",
  focused: null,
  renaming: null,
  dragging: null,
  dropPosition: () => null,
  cut: new Set(),
  pending: new Set(),
};
