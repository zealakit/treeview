<script lang="ts" generics="T">
  import {
    attachContextMenu,
    attachTreeDrag,
    attachTreeInteractions,
    getTreeAriaProps,
  } from "@zealakit/treeview";
  import type {
    TreeInteractionHandle,
    TreeKey,
    TreeOptions,
    TreeStoreSync,
  } from "@zealakit/treeview";
  import { untrack } from "svelte";
  import { createTree } from "../create-tree.svelte.js";
  import { setTreeContext } from "../tree-context.js";
  import type { TreeProps } from "../tree-types.js";

  let {
    items,
    class: className,
    children,
    treeId: treeIdProp,
    onController,
    onContextMenu,
    draggable,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    expanded = $bindable(undefined),
    selected = $bindable(undefined),
    checked = $bindable(undefined),
    focused,
    filterQuery,
    onExpandedChange,
    onSelectedChange,
    onCheckedChange,
    ...rest
  }: TreeProps<T> = $props();

  const instanceId = $props.id();
  // The tree id must stay stable for the whole life of the component (SSR ids).
  const treeId = untrack(
    () => treeIdProp ?? `zealakit-tree-${instanceId.replace(/[^a-zA-Z0-9-]/g, "")}`,
  );

  // The controller is created once; later prop changes flow through the effects.
  const initial = untrack(() => ({
    rest: { ...rest },
    items,
    expanded,
    selected,
    checked,
    focused,
    filterQuery,
  }));

  const coreOptions: TreeOptions<T> = {
    ...initial.rest,
    items: initial.items,
    onExpandedChange: (ids) => {
      onExpandedChange?.(ids);
      expanded = [...ids];
    },
    onSelectedChange: (ids) => {
      onSelectedChange?.(ids);
      selected = [...ids];
    },
    onCheckedChange: (ids, meta) => {
      onCheckedChange?.(ids, meta);
      checked = [...ids];
    },
    ...(initial.expanded === undefined ? {} : { expanded: initial.expanded }),
    ...(initial.selected === undefined ? {} : { selected: initial.selected }),
    ...(initial.checked === undefined ? {} : { checked: initial.checked }),
    ...(initial.focused === undefined ? {} : { focused: initial.focused }),
    ...(initial.filterQuery === undefined
      ? {}
      : { filterQuery: initial.filterQuery }),
  };

  const tree = createTree<T>(coreOptions, treeId);

  let syncedItems: readonly T[] = untrack(() => items);
  $effect(() => {
    if (items === syncedItems) return;
    syncedItems = items;
    tree.setItems(items);
  });

  $effect(() => {
    const next: TreeStoreSync = {
      ...(expanded === undefined ? {} : { expanded }),
      ...(selected === undefined ? {} : { selected }),
      ...(focused === undefined ? {} : { focused }),
      ...(checked === undefined ? {} : { checked }),
      ...(filterQuery === undefined ? {} : { filterQuery }),
    };
    tree.sync(next);
  });

  $effect(() => {
    onController?.(tree.controller);
  });

  let treeElement = $state<HTMLDivElement | null>(null);
  const rowElements = new Map<TreeKey, HTMLElement>();
  const elementToId = new WeakMap<HTMLElement, TreeKey>();
  let interactions: TreeInteractionHandle | null = null;
  let syncPending = false;

  const syncTree = (): void => {
    if (syncPending) return;
    syncPending = true;
    queueMicrotask(() => {
      syncPending = false;
      interactions?.sync();
    });
  };
  const registerRow = (id: TreeKey, element: HTMLElement | null): void => {
    if (element === null) {
      const prev = rowElements.get(id);
      if (prev !== undefined) elementToId.delete(prev);
      rowElements.delete(id);
    } else {
      rowElements.set(id, element);
      elementToId.set(element, id);
    }
    syncTree();
  };
  const getRowElement = (id: TreeKey): HTMLElement | null =>
    rowElements.get(id) ?? null;
  const resolveId = (row: HTMLElement): TreeKey | null =>
    elementToId.get(row) ?? null;

  $effect(() => {
    const element = treeElement;
    if (element === null) {
      interactions = null;
      return;
    }
    if (
      !element.hasAttribute("aria-label") &&
      !element.hasAttribute("aria-labelledby")
    ) {
      console.warn(
        "TreeView: give the tree an aria-label or aria-labelledby so it has an accessible name.",
      );
    }
    const handle = attachTreeInteractions(element, {
      controller: tree.controller,
      getRowElement,
      resolveId,
    });
    interactions = handle;
    handle.sync();
    const drag =
      draggable === undefined || draggable === false
        ? null
        : attachTreeDrag(element, {
            controller: tree.controller,
            getRowElement,
            resolveId,
            ...(draggable === true ? {} : { config: draggable }),
            getDir: () =>
              tree.controller.dir === "rtl"
                ? "rtl"
                : tree.controller.dir === "ltr"
                  ? "ltr"
                  : getComputedStyle(element).direction === "rtl"
                    ? "rtl"
                    : "ltr",
          });
    const menu =
      onContextMenu === undefined
        ? () => undefined
        : attachContextMenu(element, {
            controller: tree.controller,
            getRowElement,
            resolveId,
            onContextMenu,
          });
    return () => {
      drag?.destroy();
      menu();
      handle.destroy();
      interactions = null;
    };
  });

  const treeAria = getTreeAriaProps({
    treeId,
    selectionMode: tree.controller.selectionMode,
    checkable: tree.controller.checkable,
  });

  setTreeContext<T>({
    tree,
    controller: tree.controller,
    treeId,
    renderRow: null,
    registerRow,
    getRowElement,
  });
</script>

<div
  {...treeAria}
  bind:this={treeElement}
  class={className}
  data-slot="tree"
  aria-orientation={tree.controller.orientation}
  data-orientation={tree.controller.orientation}
  dir={tree.controller.dir === "auto" ? undefined : tree.controller.dir}
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
>
  {@render children?.()}
</div>
