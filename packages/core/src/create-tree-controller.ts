import { createCheckState } from "./check/check.js";
import type { CheckStateStore } from "./check/check.js";
import type { CheckableOptions } from "./check/types.js";
import { defaultTreeMessages } from "./a11y/messages.js";
import type { TreeMessages } from "./a11y/messages.js";
import type { CanDrop, MoveEvent, MoveResult, OnMove } from "./dnd/types.js";
import { validateMove } from "./dnd/validate-move.js";
import { createTreeModel } from "./model/create-tree-model.js";
import { evaluateTreeFilter } from "./model/filter.js";
import type { FilterMode, TreeFilterFn } from "./model/filter.js";
import { normalizeFilterText } from "./model/normalize.js";
import { createFlatten, getIndex } from "./model/flatten.js";
import { getPath } from "./model/find-path.js";
import { createLazyLoader } from "./model/lazy.js";
import type { LazyLoader } from "./model/lazy.js";
import { createTreeMutations } from "./model/mutate.js";
import type { TreeMutations } from "./model/mutate.js";
import { createRowAccessor } from "./model/rows.js";
import type { RowAccessor } from "./model/rows.js";
import type {
  CheckState,
  CheckStrategy,
  LoadState,
  RowStateSnapshot,
  SelectionMode,
  TreeDataSource,
  TreeKey,
  TreeModel,
  TreeOrientation,
  TreeRow,
  TreeVirtualizeOptions,
} from "./model/types.js";
import { parseSnapshot, createSnapshot } from "./persist/snapshot.js";
import type { RestorePlan, TreeSnapshot } from "./persist/snapshot.js";
import { handleTreeKey } from "./keyboard/tree-keys.js";
import type { KeyModifiers } from "./keyboard/tree-keys.js";
import { createSizeIndex } from "./virtual/size-index.js";
import type { SizeIndex } from "./virtual/size-index.js";
import { createTreeStore } from "./store/tree-store.js";
import type { TreeStore, TreeStoreSync } from "./store/tree-store.js";

export type TreeOptions<T> = {
  readonly items: readonly T[];
  readonly getId: (item: T) => TreeKey;
  readonly getParentId?: ((item: T) => TreeKey | null) | undefined;
  readonly getChildren?:
    | ((item: T) => readonly T[] | null | undefined)
    | undefined;
  readonly getTextValue?: ((item: T) => string) | undefined;
  readonly hasChildren?: ((item: T) => boolean) | undefined;
  readonly canHaveChildren?: ((item: T) => boolean) | undefined;
  readonly isDisabled?: ((item: T) => boolean) | undefined;
  readonly canDrag?: ((item: T) => boolean) | undefined;
  readonly canRename?: ((item: T) => boolean) | undefined;
  readonly expanded?: readonly TreeKey[] | undefined;
  readonly defaultExpanded?: readonly TreeKey[] | undefined;
  readonly onExpandedChange?: ((ids: readonly TreeKey[]) => void) | undefined;
  readonly selected?: readonly TreeKey[] | undefined;
  readonly defaultSelected?: readonly TreeKey[] | undefined;
  readonly onSelectedChange?: ((ids: readonly TreeKey[]) => void) | undefined;
  readonly focused?: TreeKey | null | undefined;
  readonly defaultFocused?: TreeKey | null | undefined;
  readonly onFocusedChange?: ((id: TreeKey | null) => void) | undefined;
  readonly selectionMode?: SelectionMode | undefined;
  readonly selectionFollowsFocus?: boolean | undefined;
  readonly checkable?: boolean | CheckableOptions | undefined;
  readonly checked?: readonly TreeKey[] | undefined;
  readonly defaultChecked?: readonly TreeKey[] | undefined;
  readonly onCheckedChange?:
    | ((
        ids: readonly TreeKey[],
        meta: { readonly strategy: CheckStrategy },
      ) => void)
    | undefined;
  readonly loadChildren?:
    | ((
        id: TreeKey,
        item: T,
        signal: AbortSignal,
      ) => Promise<readonly T[] | null | undefined>)
    | undefined;
  readonly loadingAnnounceDelay?: number | undefined;
  readonly loadConcurrency?: number | undefined;
  readonly onLoadError?: ((id: TreeKey, error: unknown) => void) | undefined;
  readonly maxDepth?: number | undefined;
  readonly onMove?: OnMove | undefined;
  readonly canDrop?: CanDrop | undefined;
  readonly keyboardMove?: boolean | undefined;
  readonly keyboardReorder?: boolean | undefined;
  readonly onRename?:
    | ((id: TreeKey, name: string) => boolean | void | Promise<boolean | void>)
    | undefined;
  readonly validateName?:
    | ((name: string, item: T) => string | null | undefined)
    | undefined;
  readonly messages?: Partial<TreeMessages> | undefined;
  readonly announce?:
    | ((
        message: string,
        options?: { readonly politeness?: "polite" | "assertive" },
      ) => void)
    | undefined;
  readonly warn?: ((message: string) => void) | undefined;
  readonly dir?: "ltr" | "rtl" | "auto" | undefined;
  readonly orientation?: TreeOrientation | undefined;
  readonly filterQuery?: string | undefined;
  readonly defaultFilterQuery?: string | undefined;
  readonly onFilterQueryChange?: ((query: string) => void) | undefined;
  readonly filter?: TreeFilterFn<T> | undefined;
  readonly filterMode?: FilterMode | undefined;
  readonly autoExpandMatched?: boolean | undefined;
  readonly animate?: boolean | undefined;
  readonly virtualize?: TreeVirtualizeOptions | undefined;
  readonly region?: boolean | { readonly label?: string } | undefined;
  readonly onAction?: ((id: TreeKey) => void) | undefined;
};

export type TreeController<T> = {
  readonly model: TreeModel<T>;
  readonly store: TreeStore<T>;
  readonly check: CheckStateStore<T>;
  readonly checkable: boolean;
  readonly selectionMode: SelectionMode;
  readonly dir: "ltr" | "rtl" | "auto";
  readonly orientation: TreeOrientation;
  readonly animate: boolean;
  readonly virtualize: TreeVirtualizeOptions | undefined;
  readonly getVirtualRange: (
    scrollTop: number,
    viewportHeight: number,
  ) => {
    readonly start: number;
    readonly end: number;
    readonly offsetTop: number;
    readonly totalSize: number;
  };
  readonly keyboardMove?: boolean;
  readonly keyboardReorder?: boolean;
  readonly getVersion: () => number;
  readonly subscribe: (listener: () => void) => () => void;
  readonly getRowCount: () => number;
  readonly getRowAt: (index: number) => TreeRow<T> | null;
  readonly getRow: (id: TreeKey) => TreeRow<T> | null;
  readonly getIndexOf: (id: TreeKey) => number;
  readonly getItem: (id: TreeKey) => T | null;
  readonly getText: (id: TreeKey) => string;
  readonly getDepth: (id: TreeKey) => number;
  readonly getParentId: (id: TreeKey) => TreeKey | null;
  readonly getLoadState: (id: TreeKey) => LoadState | null;
  readonly isExpanded: (id: TreeKey) => boolean;
  readonly getExpandedIds: () => readonly TreeKey[];
  readonly expand: (id: TreeKey) => void;
  readonly collapse: (id: TreeKey) => void;
  readonly toggleExpand: (id: TreeKey) => void;
  readonly expandAll: () => void;
  readonly collapseAll: () => void;
  readonly expandSiblings: (id: TreeKey) => void;
  readonly revealNode: (id: TreeKey) => Promise<boolean>;
  readonly isSelected: (id: TreeKey) => boolean;
  readonly getSelectedIds: () => readonly TreeKey[];
  readonly select: (
    id: TreeKey,
    kind?: "replace" | "toggle" | "range" | "add-range",
  ) => void;
  readonly selectAll: () => void;
  readonly clearSelection: () => void;
  readonly getCheckState: (id: TreeKey) => CheckState;
  readonly toggleCheck: (id: TreeKey) => void;
  readonly setChecked: (id: TreeKey, checked: boolean) => void;
  readonly getCheckedIds: (strategy?: CheckStrategy) => readonly TreeKey[];
  readonly setFocused: (id: TreeKey | null) => void;
  readonly getFocusedId: () => TreeKey | null;
  readonly getVisibleIds: () => readonly TreeKey[];
  readonly getFilterQuery: () => string;
  readonly setFilterQuery: (query: string) => void;
  readonly syncFilterQuery: (query: string) => void;
  readonly isFilterMatch: (id: TreeKey) => boolean;
  readonly isFilterAncestor: (id: TreeKey) => boolean;
  readonly canHaveChildren: (id: TreeKey) => boolean;
  readonly canDrag: (id: TreeKey) => boolean;
  readonly isDisabled: (id: TreeKey) => boolean;
  readonly maxDepth: number | undefined;
  readonly messages: TreeMessages;
  readonly announce: (
    message: string,
    options?: { readonly politeness?: "polite" | "assertive" },
  ) => void;
  readonly clearDragState: () => void;
  readonly getSiblingIds: (id: TreeKey) => readonly TreeKey[];
  readonly runAction: (id: TreeKey) => void;
  readonly handleKey: (
    key: string,
    modifiers?: KeyModifiers,
    dir?: "ltr" | "rtl",
  ) => boolean;
  readonly handleKeyEvent: (
    event: KeyboardEvent,
    dir?: "ltr" | "rtl",
  ) => boolean;
  readonly startRename: (id: TreeKey) => boolean;
  readonly commitRename: (value: string) => Promise<boolean>;
  readonly cancelRename: () => void;
  readonly getRenamingId: () => TreeKey | null;
  readonly getRenameError: () => string | null;
  readonly cut: (ids?: readonly TreeKey[]) => void;
  readonly paste: (targetId?: TreeKey) => Promise<MoveResult>;
  readonly clearCut: () => void;
  readonly getCutIds: () => readonly TreeKey[];
  readonly getMovePendingIds: () => readonly TreeKey[];
  readonly validateMove: (
    ids: readonly TreeKey[],
    target: { readonly parentId: TreeKey | null; readonly index: number },
  ) => MoveResult;
  readonly move: (
    ids: readonly TreeKey[],
    target: { readonly parentId: TreeKey | null; readonly index: number },
    source?: "pointer" | "keyboard",
  ) => Promise<MoveResult>;
  readonly snapshot: () => TreeSnapshot;
  readonly restore: (input: unknown) => Promise<RestorePlan>;
  readonly insert: (
    parentId: TreeKey | null,
    items: readonly T[],
    index?: number,
  ) => readonly TreeKey[];
  readonly remove: (ids: readonly TreeKey[]) => void;
  readonly update: (id: TreeKey, item: T) => void;
  readonly setItems: (items: readonly T[]) => void;
  readonly sync: (props: Partial<TreeStoreSync>) => void;
  readonly destroy: () => void;
};

const SELECTION_KINDS = new Set(["replace", "toggle", "range", "add-range"]);

/** Compose the model, store, checks, lazy loader, mutations and move rules. */
export function createTreeController<T>(
  options: TreeOptions<T>,
): TreeController<T> {
  const data: TreeDataSource<T> =
    options.getChildren !== undefined
      ? {
          items: options.items,
          getId: options.getId,
          getChildren: options.getChildren,
        }
      : {
          items: options.items,
          getId: options.getId,
          getParentId: options.getParentId ?? (() => null),
        };

  const model = createTreeModel(data, {
    ...(options.hasChildren === undefined
      ? {}
      : { hasChildren: options.hasChildren }),
    ...(options.warn === undefined ? {} : { warn: options.warn }),
  });
  const flat = createFlatten();
  const checkable =
    options.checkable !== undefined && options.checkable !== false;
  const selectionMode: SelectionMode = checkable
    ? "none"
    : (options.selectionMode ?? "single");
  const messages: TreeMessages = {
    ...defaultTreeMessages,
    ...options.messages,
  };

  const store = createTreeStore(model, flat, {
    expanded: options.expanded,
    defaultExpanded: options.defaultExpanded,
    onExpandedChange: options.onExpandedChange,
    selected: options.selected,
    defaultSelected: options.defaultSelected,
    onSelectedChange: options.onSelectedChange,
    focused: options.focused,
    defaultFocused: options.defaultFocused,
    onFocusedChange: options.onFocusedChange,
    selectionMode,
    selectionFollowsFocus: options.selectionFollowsFocus,
    isDisabled: options.isDisabled,
    warn: options.warn,
  });

  const filterMode: FilterMode = options.filterMode ?? "hide";
  let filterQuery = options.filterQuery ?? options.defaultFilterQuery ?? "";
  const filterMatcher: TreeFilterFn<T> =
    options.filter ??
    ((item, query) =>
      normalizeFilterText(
        options.getTextValue?.(item) ?? String(options.getId(item)),
      ).includes(normalizeFilterText(query)));
  let filterResult = evaluateTreeFilter(
    model,
    filterQuery,
    filterMatcher,
    filterMode,
  );
  flat.visibleIds = filterResult.visibleIds;
  let preFilterExpanded: TreeKey[] | null = null;
  const filterControlled = options.filterQuery !== undefined;

  const checkedControlled = options.checked !== undefined;
  const checkOptions =
    typeof options.checkable === "object" ? options.checkable : {};
  const check = createCheckState(model, {
    cascade: checkOptions.cascade,
    strategy: checkOptions.strategy,
    isDisabled: options.isDisabled,
    warn: options.warn,
  });
  if (options.defaultChecked !== undefined || options.checked !== undefined) {
    check.applyInitialChecked(options.checked ?? options.defaultChecked ?? []);
  }

  const announce = options.announce ?? (() => undefined);
  const lazy: LazyLoader | null =
    options.loadChildren === undefined
      ? null
      : createLazyLoader(model, flat, store, {
          getId: options.getId,
          getChildren: options.getChildren,
          hasChildren: options.hasChildren,
          loadChildren: options.loadChildren,
          check,
          announce,
          messages,
          onLoadError: options.onLoadError,
          getLabel: options.getTextValue,
          loadingAnnounceDelay: options.loadingAnnounceDelay,
          loadConcurrency: options.loadConcurrency,
        });

  const mutations: TreeMutations<T> = createTreeMutations({
    model,
    flat,
    store,
    check,
    getId: options.getId,
    getChildren: options.getChildren,
    hasChildren: options.hasChildren,
    onBeforeRemove: (ids) => lazy?.abortFor(ids),
  });

  const rows: RowAccessor<T> = createRowAccessor(
    model,
    flat,
    options.isDisabled === undefined ? {} : { isDisabled: options.isDisabled },
  );

  const isContainer = (id: TreeKey): boolean => {
    const node = model.nodes.get(id);
    if (node === undefined) return false;
    return (
      options.canHaveChildren?.(node.item) ??
      (node.children === null || node.children.length > 0)
    );
  };
  const canDrag = (id: TreeKey): boolean => {
    const node = model.nodes.get(id);
    return node === undefined ? false : (options.canDrag?.(node.item) ?? true);
  };
  const labelOf = (id: TreeKey): string => {
    const node = model.nodes.get(id);
    if (node === undefined) return String(id);
    return options.getTextValue?.(node.item) ?? String(id);
  };

  let renamingId: TreeKey | null = null;
  let renameError: string | null = null;
  let cutIds = new Set<TreeKey>();
  const movePending = new Set<TreeKey>();

  const emitChecked = (): void => {
    options.onCheckedChange?.(check.getCheckedIds(), {
      strategy: checkOptions.strategy ?? "all",
    });
  };

  const rowSnapshot = (): RowStateSnapshot => ({
    expanded: store.getExpandedSet(),
    selected: store.getSelectedSet(),
    checked: (id) => check.getCheckState(id),
    focused: store.getFocusedId(),
    renaming: renamingId,
    dragging: null,
    dropPosition: () => null,
    cut: cutIds,
    pending: movePending,
  });

  const getRow = (id: TreeKey): TreeRow<T> | null => {
    const index = getIndex(model, flat, id);
    if (index < 0) return null;
    return rows.getRowAt(index, rowSnapshot());
  };

  const bump = (): void => {
    store.emitter.notify();
  };

  const applyFilter = (query: string): void => {
    filterQuery = query;
    filterResult = evaluateTreeFilter(model, query, filterMatcher, filterMode);
    flat.visibleIds = filterResult.visibleIds;
    if (filterResult.active) {
      if (options.autoExpandMatched !== false) {
        if (preFilterExpanded === null) {
          preFilterExpanded = [...store.getExpandedIds()];
        }
        store.setExpandedIds([
          ...new Set([...store.getExpandedIds(), ...filterResult.ancestorIds]),
        ]);
      }
    } else if (preFilterExpanded !== null) {
      store.setExpandedIds(preFilterExpanded);
      preFilterExpanded = null;
    }
    store.refresh();
  };

  if (filterResult.active && options.autoExpandMatched !== false) {
    preFilterExpanded = [...store.getExpandedIds()];
    store.setExpandedIds([
      ...new Set([...store.getExpandedIds(), ...filterResult.ancestorIds]),
    ]);
  }

  const detach = (id: TreeKey): void => {
    const node = model.nodes.get(id);
    if (node === undefined) return;
    if (node.parentId === null) {
      model.roots = model.roots.filter((root) => root !== id);
    } else {
      const parent = model.nodes.get(node.parentId);
      if (parent?.children != null) {
        parent.children = parent.children.filter((child) => child !== id);
      }
    }
    node.parentId = null;
  };

  const insertAt = (
    parentId: TreeKey | null,
    index: number,
    id: TreeKey,
  ): void => {
    const node = model.nodes.get(id);
    if (node === undefined) return;
    const siblings =
      parentId === null
        ? model.roots
        : (model.nodes.get(parentId)?.children ?? model.roots);
    const at = Math.max(0, Math.min(index, siblings.length));
    siblings.splice(at, 0, id);
    node.parentId = parentId;
  };

  const updateDepth = (
    startId: TreeKey,
    startDepth: number,
    seen: Set<TreeKey>,
  ): void => {
    const stack: { readonly id: TreeKey; readonly depth: number }[] = [
      { id: startId, depth: startDepth },
    ];
    while (stack.length > 0) {
      const entry = stack.pop();
      if (entry === undefined || seen.has(entry.id)) continue;
      seen.add(entry.id);
      const node = model.nodes.get(entry.id);
      if (node === undefined) continue;
      node.depth = entry.depth;
      if (node.children === null) continue;
      for (const child of node.children) {
        stack.push({ id: child, depth: entry.depth + 1 });
      }
    }
  };

  const applyMoves = (
    moves: readonly {
      readonly id: TreeKey;
      readonly from: {
        readonly parentId: TreeKey | null;
        readonly index: number;
      };
      readonly to: {
        readonly parentId: TreeKey | null;
        readonly index: number;
      };
    }[],
  ): void => {
    for (const move of moves) detach(move.id);
    for (const move of moves)
      insertAt(move.to.parentId, move.to.index, move.id);
    const seen = new Set<TreeKey>();
    for (const move of moves) {
      const parentDepth =
        move.to.parentId === null
          ? -1
          : (model.nodes.get(move.to.parentId)?.depth ?? -1);
      updateDepth(move.id, parentDepth + 1, seen);
    }
  };

  const revertMoves = (
    moves: readonly {
      readonly id: TreeKey;
      readonly from: {
        readonly parentId: TreeKey | null;
        readonly index: number;
      };
      readonly to: {
        readonly parentId: TreeKey | null;
        readonly index: number;
      };
    }[],
  ): void => {
    for (const move of moves) detach(move.id);
    const ordered = [...moves].sort((a, b) => a.from.index - b.from.index);
    for (const move of ordered)
      insertAt(move.from.parentId, move.from.index, move.id);
    const seen = new Set<TreeKey>();
    for (const move of moves) {
      const parentDepth =
        move.from.parentId === null
          ? -1
          : (model.nodes.get(move.from.parentId)?.depth ?? -1);
      updateDepth(move.id, parentDepth + 1, seen);
    }
  };

  const dir = options.dir ?? "auto";
  const orientation: TreeOrientation = options.orientation ?? "vertical";
  const animate = options.animate ?? false;
  const virtualize = options.virtualize;
  let destroyed = false;
  let sizeIndex: SizeIndex | null = null;
  const getVirtualRange = (scrollTop: number, viewportHeight: number) => {
    const count = store.flat.visible.length;
    if (virtualize === undefined) {
      return {
        start: 0,
        end: count,
        offsetTop: 0,
        totalSize: 0,
      };
    }
    if (sizeIndex === null) {
      sizeIndex = createSizeIndex(count, virtualize.estimateRowHeight);
    } else {
      sizeIndex.resize(count);
    }
    const range = sizeIndex.getVisibleRange(
      scrollTop,
      viewportHeight,
      virtualize.overscan ?? 0,
    );
    return {
      ...range,
      totalSize: sizeIndex.getTotalSize(),
    };
  };
  const runAction = (id: TreeKey): void => {
    if (options.onAction !== undefined) {
      options.onAction(id);
      return;
    }
    const node = model.nodes.get(id);
    if (node === undefined) return;
    if (selectionMode !== "none") {
      store.select(id);
      return;
    }
    if (node.children === null || node.children.length > 0)
      store.toggleExpand(id);
  };

  const controller: TreeController<T> = {
    model,
    store,
    check,
    checkable,
    selectionMode,
    dir,
    orientation,
    animate,
    virtualize,
    getVirtualRange,
    canHaveChildren: isContainer,
    canDrag,
    isDisabled: (id) => {
      const node = model.nodes.get(id);
      return node === undefined
        ? true
        : (options.isDisabled?.(node.item) ?? false);
    },
    maxDepth: options.maxDepth,
    messages,
    announce,
    clearDragState: () => {
      bump();
    },
    ...(options.keyboardMove === undefined
      ? {}
      : { keyboardMove: options.keyboardMove }),
    ...(options.keyboardReorder === undefined
      ? {}
      : { keyboardReorder: options.keyboardReorder }),
    runAction,
    getVersion: store.getVersion,
    subscribe: store.subscribe,
    getRowCount: () => flat.visible.length,
    getRowAt: (index) => rows.getRowAt(index, rowSnapshot()),
    getRow,
    getIndexOf: (id) => getIndex(model, flat, id),
    getItem: (id) => model.nodes.get(id)?.item ?? null,
    getText: (id) => labelOf(id),
    getDepth: (id) => model.nodes.get(id)?.depth ?? -1,
    getParentId: (id) => model.nodes.get(id)?.parentId ?? null,
    getLoadState: (id) => model.nodes.get(id)?.loadState ?? null,
    isExpanded: store.isExpanded,
    getExpandedIds: store.getExpandedIds,
    expand: (id) => {
      const node = model.nodes.get(id);
      if (node === undefined) return;
      if (node.children === null && lazy !== null) {
        lazy.expand(id);
        return;
      }
      store.expand(id);
    },
    collapse: (id) => {
      if (lazy !== null && lazy.isPending(id)) lazy.collapse(id);
      else store.collapse(id);
    },
    toggleExpand: (id) => {
      if (store.isExpanded(id)) controller.collapse(id);
      else controller.expand(id);
    },
    expandAll: store.expandAll,
    collapseAll: store.collapseAll,
    expandSiblings: (id) => {
      if (lazy !== null) {
        lazy.expandSiblings(id);
        return;
      }
      for (const siblingId of controller.getSiblingIds(id)) {
        store.expand(siblingId);
      }
    },
    revealNode: async (id) => {
      if (lazy !== null) return lazy.revealNode(id);
      for (const ancestor of getPath(model, id)) {
        if (ancestor === id) break;
        const node = model.nodes.get(ancestor);
        if (
          node !== undefined &&
          node.children !== null &&
          node.children.length > 0
        ) {
          store.expand(ancestor);
        }
      }
      return store.getVisibleIds().includes(id);
    },
    isSelected: store.isSelected,
    getSelectedIds: store.getSelectedIds,
    select: (id, kind) => {
      store.select(
        id,
        SELECTION_KINDS.has(kind ?? "replace") ? kind : "replace",
      );
    },
    selectAll: store.selectAll,
    clearSelection: store.clearSelection,
    getCheckState: check.getCheckState,
    toggleCheck: (id) => {
      if (checkedControlled) {
        const prevOwn = new Map(check.ownChecked);
        const prevPending = new Set(check.pendingChecked);
        check.toggleCheck(id);
        const nextIds = check.getCheckedIds();
        check.replaceState(prevOwn, prevPending);
        options.onCheckedChange?.(nextIds, {
          strategy: checkOptions.strategy ?? "all",
        });
        return;
      }
      check.toggleCheck(id);
      emitChecked();
      bump();
    },
    setChecked: (id, value) => {
      if (checkedControlled) {
        const prevOwn = new Map(check.ownChecked);
        const prevPending = new Set(check.pendingChecked);
        check.setChecked(id, value);
        const nextIds = check.getCheckedIds();
        check.replaceState(prevOwn, prevPending);
        options.onCheckedChange?.(nextIds, {
          strategy: checkOptions.strategy ?? "all",
        });
        return;
      }
      check.setChecked(id, value);
      emitChecked();
      bump();
    },
    getCheckedIds: check.getCheckedIds,
    setFocused: store.setFocused,
    getFocusedId: store.getFocusedId,
    getVisibleIds: store.getVisibleIds,
    getFilterQuery: () => filterQuery,
    setFilterQuery(query) {
      if (filterControlled) {
        options.onFilterQueryChange?.(query);
        return;
      }
      applyFilter(query);
    },
    syncFilterQuery(query) {
      if (query === filterQuery) return;
      applyFilter(query);
    },
    isFilterMatch: (id) => filterResult.matchedIds.has(id),
    isFilterAncestor: (id) => filterResult.ancestorIds.has(id),
    getSiblingIds(id) {
      const node = model.nodes.get(id);
      if (node === undefined) return [];
      return node.parentId === null
        ? [...model.roots]
        : [...(model.nodes.get(node.parentId)?.children ?? [])];
    },
    handleKey(key, modifiers, resolved) {
      return handleTreeKey(
        controller,
        key,
        modifiers,
        resolved === undefined ? {} : { dir: resolved },
      );
    },
    handleKeyEvent(event, resolved) {
      return handleTreeKey(
        controller,
        event.key,
        {
          ctrl: event.ctrlKey,
          meta: event.metaKey,
          alt: event.altKey,
          shift: event.shiftKey,
          isComposing: event.isComposing,
          keyCode: event.keyCode,
        },
        resolved === undefined ? {} : { dir: resolved },
      );
    },
    startRename(id) {
      const node = model.nodes.get(id);
      if (node === undefined || options.onRename === undefined) return false;
      if (options.canRename?.(node.item) === false) return false;
      renamingId = id;
      renameError = null;
      bump();
      return true;
    },
    async commitRename(value) {
      if (renamingId === null || options.onRename === undefined) return false;
      const id = renamingId;
      const node = model.nodes.get(id);
      if (node === undefined) {
        renamingId = null;
        return false;
      }
      const trimmed = value.trim();
      const current = options.getTextValue?.(node.item) ?? String(id);
      if (trimmed.length === 0 || trimmed === current) {
        renamingId = null;
        renameError = null;
        bump();
        return false;
      }
      const invalid = options.validateName?.(trimmed, node.item);
      if (typeof invalid === "string" && invalid.length > 0) {
        renameError = invalid;
        announce(invalid, { politeness: "assertive" });
        bump();
        return false;
      }
      try {
        const outcome = await options.onRename(id, trimmed);
        if (outcome === false) throw new Error("rejected");
        if (renamingId !== id) return false;
        renamingId = null;
        renameError = null;
        bump();
        return true;
      } catch (error) {
        if (renamingId !== id) return false;
        const reason = error instanceof Error ? error.message : String(error);
        renameError = reason;
        renamingId = null;
        announce(messages.renameRejected(reason));
        bump();
        return false;
      }
    },
    cancelRename() {
      if (renamingId === null && renameError === null) return;
      renamingId = null;
      renameError = null;
      bump();
    },
    getRenamingId: () => renamingId,
    getRenameError: () => renameError,
    cut(ids) {
      const selected = store.getSelectedIds();
      const focused = store.getFocusedId();
      const source =
        ids ??
        (selected.length > 0 ? selected : focused === null ? [] : [focused]);
      const next = new Set(source.filter((id) => canDrag(id)));
      if (next.size === 0) return;
      cutIds = next;
      if (cutIds.size > 0) announce(messages.cut(cutIds.size));
      bump();
    },
    async paste(targetId) {
      if (cutIds.size === 0) return { ok: false, reason: "empty" };
      const id = targetId ?? store.getFocusedId();
      if (id === null) return { ok: false, reason: "not-found" };
      const node = model.nodes.get(id);
      if (node === undefined) return { ok: false, reason: "not-found" };
      const inside = isContainer(id);
      const siblings =
        node.parentId === null
          ? model.roots
          : (model.nodes.get(node.parentId)?.children ?? []);
      const at = siblings.indexOf(id);
      const target = inside
        ? { parentId: id, index: node.children?.length ?? 0 }
        : { parentId: node.parentId, index: Math.max(0, at) + 1 };
      const moving = [...cutIds];
      controller.clearCut();
      const result = await controller.move(moving, target, "keyboard");
      if (!result.ok) {
        cutIds = new Set(moving);
        bump();
      }
      return result;
    },
    clearCut() {
      if (cutIds.size === 0) return;
      cutIds = new Set();
      bump();
    },
    getCutIds: () => [...cutIds],
    getMovePendingIds: () => [...movePending],
    validateMove(ids, target) {
      return validateMove({
        model,
        ids,
        target,
        maxDepth: options.maxDepth,
        pendingIds: movePending,
        canDrag: options.canDrag,
        canHaveChildren: options.canHaveChildren,
        canDrop:
          options.canDrop === undefined
            ? undefined
            : (event) => options.canDrop?.(event) !== false,
      });
    },
    async move(ids, target, source = "keyboard") {
      const result = controller.validateMove(ids, target);
      if (!result.ok) return result;
      const event: MoveEvent = { ...result.event, source };
      for (const id of event.ids) movePending.add(id);
      applyMoves(event.moves);
      check.recomputeAll();
      store.refresh();
      try {
        const outcome = await options.onMove?.(event);
        if (outcome === false) throw new Error("rejected");
        const parentTarget = event.moves[0]?.to.parentId ?? null;
        if (parentTarget !== null) {
          const parent = model.nodes.get(parentTarget);
          if (parent?.children !== null && parent?.children !== undefined) {
            store.expand(parentTarget);
          }
        }
        const first = event.moves[0];
        if (first !== undefined) {
          const parentNode =
            first.to.parentId === null
              ? null
              : (model.nodes.get(first.to.parentId) ?? null);
          const parentLabel =
            parentNode === null
              ? "root"
              : (options.getTextValue?.(parentNode.item) ??
                String(first.to.parentId));
          announce(
            messages.moveDone(
              labelOf(first.id),
              parentLabel,
              (model.nodes.get(first.id)?.depth ?? 0) + 1,
              first.to.index + 1,
              parentNode?.children?.length ?? model.roots.length,
            ),
          );
        }
        return { ok: true, event };
      } catch (error) {
        revertMoves(event.moves);
        check.recomputeAll();
        store.refresh();
        const reason = error instanceof Error ? error.message : String(error);
        announce(messages.moveRejected(labelOf(event.ids[0] ?? 0), reason));
        return { ok: false, reason: "app-rejected" };
      } finally {
        for (const id of event.ids) movePending.delete(id);
        store.refresh();
      }
    },
    snapshot: () =>
      createSnapshot({
        expanded: store.getExpandedIds(),
        selected: store.getSelectedIds(),
        checked: check.getCheckedIds(),
        focused: store.getFocusedId(),
        cut: cutIds,
      }),
    async restore(input) {
      const plan = parseSnapshot(input, {
        isKnown: (id) => model.nodes.has(id),
      });
      if (!plan.ok || plan.snapshot === null) return plan;
      store.setExpandedIds(plan.snapshot.expanded);
      store.setSelectedIds(plan.snapshot.selected);
      check.applyInitialChecked(plan.snapshot.checked);
      if (plan.snapshot.focused !== null)
        store.setFocused(plan.snapshot.focused);
      cutIds = new Set(plan.snapshot.cut);
      if (lazy !== null) {
        const targets = plan.snapshot.expanded.filter((id) => {
          const node = model.nodes.get(id);
          return node !== undefined && node.children === null;
        });
        const limit = Math.max(1, options.loadConcurrency ?? 4);
        const queue = [...targets];
        await new Promise<void>((resolve) => {
          let active = 0;
          const pump = (): void => {
            while (!destroyed && active < limit && queue.length > 0) {
              const id = queue.shift();
              if (id === undefined) break;
              active += 1;
              void lazy.load(id).finally(() => {
                active -= 1;
                pump();
              });
            }
            if (active === 0 && (destroyed || queue.length === 0)) resolve();
          };
          pump();
        });
      }
      if (!destroyed) store.refresh();
      return plan;
    },
    insert: (parentId, items, index) => {
      const attached = mutations.insert(parentId, items, index);
      return attached;
    },
    remove: (ids) => {
      mutations.remove(ids);
      for (const id of ids) cutIds.delete(id);
      bump();
    },
    update: (id, item) => mutations.update(id, item),
    setItems: (items) => {
      mutations.rebuild(
        options.getChildren !== undefined
          ? { items, getId: options.getId, getChildren: options.getChildren }
          : {
              items,
              getId: options.getId,
              getParentId: options.getParentId ?? (() => null),
            },
      );
    },
    sync: (props) => {
      store.sync(props);
      if (
        checkedControlled &&
        "checked" in props &&
        props.checked !== undefined
      ) {
        if (check.setCheckedIds(props.checked)) bump();
      }
      if (
        filterControlled &&
        "filterQuery" in props &&
        props.filterQuery !== undefined
      ) {
        controller.syncFilterQuery(props.filterQuery);
      }
    },
    destroy: () => {
      destroyed = true;
      lazy?.destroy();
      store.emitter.clear();
    },
  };

  return controller;
}
