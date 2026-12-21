import { getPath, isDescendant } from "../model/find-path.js";
import {
  rebuildVisible,
  spliceCollapse,
  spliceExpand,
} from "../model/flatten.js";
import type { TreeFlatten } from "../model/flatten.js";
import type { SelectionMode, TreeKey, TreeModel } from "../model/types.js";
import {
  applySelection,
  orderTreeKeys,
  pruneSelection,
  selectAllIds,
} from "../selection/selection.js";
import type { SelectionKind } from "../selection/selection.js";
import { createControllable, sameIdSet } from "./controllable.js";
import { createEmitter } from "./emitter.js";
import type { Emitter } from "./emitter.js";

export type TreeStoreOptions<T> = {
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
  readonly isDisabled?: ((item: T) => boolean) | undefined;
  readonly warn?: ((message: string) => void) | undefined;
};

export type TreeStoreSync = {
  readonly expanded?: readonly TreeKey[] | undefined;
  readonly selected?: readonly TreeKey[] | undefined;
  readonly focused?: TreeKey | null | undefined;
  readonly checked?: readonly TreeKey[] | undefined;
  readonly filterQuery?: string | undefined;
};

export type TreeStore<T> = {
  readonly model: TreeModel<T>;
  readonly flat: TreeFlatten;
  readonly emitter: Emitter;
  readonly selectionMode: SelectionMode;
  readonly sync: (next: TreeStoreSync) => void;
  readonly isExpanded: (id: TreeKey) => boolean;
  readonly isSelected: (id: TreeKey) => boolean;
  readonly getExpandedIds: () => readonly TreeKey[];
  readonly getSelectedIds: () => readonly TreeKey[];
  readonly getExpandedSet: () => ReadonlySet<TreeKey>;
  readonly getSelectedSet: () => ReadonlySet<TreeKey>;
  readonly getFocusedId: () => TreeKey | null;
  readonly getVisibleIds: () => readonly TreeKey[];
  readonly expand: (id: TreeKey) => void;
  readonly collapse: (id: TreeKey) => void;
  readonly toggleExpand: (id: TreeKey) => void;
  readonly expandAll: () => void;
  readonly collapseAll: () => void;
  readonly select: (id: TreeKey, kind?: SelectionKind) => void;
  readonly selectAll: () => void;
  readonly clearSelection: () => void;
  readonly setFocused: (id: TreeKey | null) => void;
  /** Drop state for removed ids (mutations own the focus fallback). */
  readonly pruneState: (removed: ReadonlySet<TreeKey>) => void;
  /** Rebuild the visible projection and notify subscribers. */
  readonly refresh: () => void;
  readonly setExpandedIds: (ids: readonly TreeKey[]) => void;
  readonly setSelectedIds: (ids: readonly TreeKey[]) => void;
  readonly subscribe: (listener: () => void) => () => void;
  readonly getVersion: () => number;
};

/**
 * The state machine shared by every adapter: controllable expansion, selection
 * and focus, kept in sync with the flat projection.
 */
export function createTreeStore<T>(
  model: TreeModel<T>,
  flat: TreeFlatten,
  options: TreeStoreOptions<T> = {},
): TreeStore<T> {
  const emitter = createEmitter();
  const selectionMode = options.selectionMode ?? "single";
  const selectionFollowsFocus = options.selectionFollowsFocus ?? false;
  const isItemDisabled = (item: T): boolean =>
    options.isDisabled?.(item) ?? false;
  const isDisabledId = (id: TreeKey): boolean => {
    const node = model.nodes.get(id);
    return node === undefined ? true : isItemDisabled(node.item);
  };
  const ordered = (ids: Iterable<TreeKey>): readonly TreeKey[] =>
    orderTreeKeys(ids, model, flat.visible);

  let expanded = new Set<TreeKey>(
    options.expanded ?? options.defaultExpanded ?? [],
  );
  let selected = new Set<TreeKey>(
    options.selected ?? options.defaultSelected ?? [],
  );
  let focused: TreeKey | null =
    options.focused ?? options.defaultFocused ?? null;
  let anchorId: TreeKey | null = null;

  const expandedCtrl = createControllable<Set<TreeKey>>({
    controlled: options.expanded !== undefined,
    defaultValue: expanded,
    equals: sameIdSet,
    onChange: (next) => options.onExpandedChange?.(ordered(next)),
    warn: options.warn,
    name: "expanded",
  });
  const selectedCtrl = createControllable<Set<TreeKey>>({
    controlled: options.selected !== undefined,
    defaultValue: selected,
    equals: sameIdSet,
    onChange: (next) => options.onSelectedChange?.(ordered(next)),
    warn: options.warn,
    name: "selected",
  });
  const focusedControlled =
    "focused" in options && options.focused !== undefined;
  const focusedCtrl = createControllable<TreeKey | null>({
    controlled: focusedControlled,
    defaultValue: focused,
    equals: (a, b) => a === b,
    onChange: (next) => options.onFocusedChange?.(next),
    warn: options.warn,
    name: "focused",
  });

  rebuildVisible(model, expanded, flat);

  const applyExpanded = (next: Set<TreeKey>): boolean => {
    if (sameIdSet(expanded, next)) return false;
    expandedCtrl.set(next);
    if (expandedCtrl.controlled) return false;
    expanded = next;
    return true;
  };

  const applySelected = (
    next: Set<TreeKey>,
    nextAnchor: TreeKey | null,
  ): boolean => {
    anchorId = nextAnchor;
    if (sameIdSet(selected, next)) return false;
    selectedCtrl.set(next);
    if (selectedCtrl.controlled) return false;
    selected = next;
    return true;
  };

  const store: TreeStore<T> = {
    model,
    flat,
    emitter,
    selectionMode,
    sync(next) {
      let dirtyVisible = false;
      let dirty = false;
      if ("expanded" in next) {
        const nextSet =
          next.expanded === undefined ? undefined : new Set(next.expanded);
        expandedCtrl.sync(nextSet);
        if (
          expandedCtrl.controlled &&
          nextSet !== undefined &&
          !sameIdSet(expanded, nextSet)
        ) {
          expanded = nextSet;
          dirtyVisible = true;
          dirty = true;
        }
      }
      if ("selected" in next) {
        const nextSet =
          next.selected === undefined ? undefined : new Set(next.selected);
        selectedCtrl.sync(nextSet);
        if (
          selectedCtrl.controlled &&
          nextSet !== undefined &&
          !sameIdSet(selected, nextSet)
        ) {
          selected = nextSet;
          dirty = true;
        }
      }
      if ("focused" in next) {
        focusedCtrl.sync(next.focused);
        if (
          focusedCtrl.controlled &&
          next.focused !== undefined &&
          focused !== next.focused
        ) {
          focused = next.focused;
          dirty = true;
        }
      }
      if (dirtyVisible) rebuildVisible(model, expanded, flat);
      if (dirty) emitter.notify();
    },
    isExpanded: (id) => expanded.has(id),
    isSelected: (id) => selected.has(id),
    getExpandedIds: () => ordered(expanded),
    getSelectedIds: () => ordered(selected),
    getExpandedSet: () => expanded,
    getSelectedSet: () => selected,
    getFocusedId: () => focused,
    getVisibleIds: () => [...flat.visible],
    expand(id) {
      const node = model.nodes.get(id);
      // A loaded leaf cannot expand; `null` children are a lazy branch and may.
      if (
        node === undefined ||
        (node.children !== null && node.children.length === 0)
      ) {
        return;
      }
      if (expanded.has(id)) return;
      const next = new Set(expanded);
      next.add(id);
      if (!applyExpanded(next)) return;
      spliceExpand(model, expanded, id, flat);
      emitter.notify();
    },
    collapse(id) {
      if (!expanded.has(id)) return;
      if (
        focused !== null &&
        focused !== id &&
        isDescendant(model, focused, id)
      ) {
        store.setFocused(id);
      }
      const next = new Set(expanded);
      next.delete(id);
      if (!applyExpanded(next)) return;
      spliceCollapse(model, id, flat);
      emitter.notify();
    },
    toggleExpand(id) {
      if (expanded.has(id)) store.collapse(id);
      else store.expand(id);
    },
    expandAll() {
      const next = new Set(expanded);
      for (const node of model.nodes.values()) {
        if (node.children !== null && node.children.length > 0)
          next.add(node.id);
      }
      if (!applyExpanded(next)) return;
      rebuildVisible(model, expanded, flat);
      emitter.notify();
    },
    collapseAll() {
      if (expanded.size === 0) return;
      if (focused !== null) {
        const root = getPath(model, focused)[0];
        if (root !== undefined && root !== focused) store.setFocused(root);
      }
      if (!applyExpanded(new Set<TreeKey>())) return;
      rebuildVisible(model, expanded, flat);
      emitter.notify();
    },
    select(id, kind = "replace") {
      if (selectionMode === "none") return;
      const result = applySelection(selected, id, kind, {
        mode: selectionMode,
        visible: flat.visible,
        anchorId,
        isDisabled: isDisabledId,
      });
      if (!applySelected(result.selected, result.anchorId)) return;
      emitter.notify();
    },
    selectAll() {
      if (selectionMode !== "multiple") return;
      const next = selectAllIds(model, (_id, item) => isItemDisabled(item));
      if (!applySelected(next, anchorId)) return;
      emitter.notify();
    },
    clearSelection() {
      if (!applySelected(new Set(), null)) return;
      emitter.notify();
    },
    setFocused(id) {
      if (focused === id) return;
      if (focusedCtrl.controlled) {
        focusedCtrl.set(id);
      } else {
        focused = id;
        focusedCtrl.set(id);
        emitter.notify();
      }
      if (selectionFollowsFocus && id !== null && selectionMode !== "none") {
        store.select(id);
      }
    },
    pruneState(removed) {
      const nextExpanded = new Set(expanded);
      const nextSelected = new Set(selected);
      for (const id of removed) {
        nextExpanded.delete(id);
        nextSelected.delete(id);
      }
      if (sameIdSet(nextExpanded, expanded) === false) {
        expanded = nextExpanded;
        expandedCtrl.sync(nextExpanded);
      }
      if (sameIdSet(nextSelected, selected) === false) {
        selected = nextSelected;
        selectedCtrl.sync(nextSelected);
      }
      if (anchorId !== null && removed.has(anchorId)) anchorId = null;
      if (focused !== null && removed.has(focused)) {
        focused = null;
        focusedCtrl.sync(null);
      }
    },
    refresh() {
      rebuildVisible(model, expanded, flat);
      emitter.notify();
    },
    setExpandedIds(ids) {
      const next = new Set(ids);
      if (!applyExpanded(next) && expandedCtrl.controlled) return;
      rebuildVisible(model, expanded, flat);
      emitter.notify();
    },
    setSelectedIds(ids) {
      const next = pruneSelection(new Set(ids), model);
      if (!applySelected(next, null) && selectedCtrl.controlled) return;
      emitter.notify();
    },
    subscribe: emitter.subscribe,
    getVersion: emitter.getVersion,
  };

  return store;
}
