<script lang="ts" generics="T">
  import { untrack } from "svelte";
  import { escapeTreeKey, getRowAriaProps } from "@zealakit/treeview-core";
  import type { TreeRow } from "@zealakit/treeview-core";
  import { waitForExit } from "@zealakit/ui-engine/presence";
  import type { HTMLAttributes } from "svelte/elements";
  import TreeGroup from "./TreeGroup.svelte";
  import {
    getTreeContext,
    setRowContext,
  } from "../tree-context.js";
  import type { TreeItemProps } from "../tree-types.js";

  let { row, children }: TreeItemProps<T> = $props();

  const tree = getTreeContext<T>();
  setRowContext<T>({
    get row() {
      return row;
    },
  });

  let element = $state<HTMLElement | null>(null);
  $effect(() => {
    tree.registerRow(row.id, element);
    return () => tree.registerRow(row.id, null);
  });

  let tick = $state(0);
  $effect(() => {
    const unsubscribe = tree.controller.subscribe(() => {
      tick += 1;
    });
    return unsubscribe;
  });

  $effect(() => {
    void tick;
    void tree.tree.rows;
    void tree.tree.rowCount;
    const node = element;
    if (node === null) return;

    if (tree.controller.isFilterMatch(row.id)) {
      node.setAttribute("data-filter-match", "true");
    } else {
      node.removeAttribute("data-filter-match");
    }
    if (tree.controller.isFilterAncestor(row.id)) {
      node.setAttribute("data-filter-ancestor", "true");
    } else {
      node.removeAttribute("data-filter-ancestor");
    }
  });

  const labelId = $derived(`${tree.treeId}-l-${escapeTreeKey(row.id)}`);
  const aria = $derived(
    getRowAriaProps(
      row,
      {
        selectionMode: tree.controller.selectionMode,
        checkable: tree.controller.checkable,
      },
      tree.treeId,
      labelId,
    ) as unknown as HTMLAttributes<HTMLDivElement>,
  );
  const renderRow = $derived(tree.renderRow);
  const childRows = $derived.by((): TreeRow<T>[] => {
    if (!row.expanded || !row.hasChildren) return [];
    return tree.tree.rows.filter((child) => child.parentId === row.id);
  });

  let renderGroup = $state(untrack(() => row.expanded));
  let groupElement = $state<HTMLElement | null>(null);
  let closingRows = $state.raw<readonly TreeRow<T>[]>([]);
  let groupToken = 0;

  $effect(() => {
    const expanded = row.expanded;
    const hasChildren = row.hasChildren;
    const isVirtual = tree.virtual === true;
    const animate = tree.controller.animate;
    const token = ++groupToken;
    if (expanded) {
      renderGroup = true;
      closingRows = childRows;
      return;
    }
    if (!animate || !hasChildren || isVirtual) {
      renderGroup = false;
      closingRows = [];
      return;
    }
    const groupNode = untrack(() => groupElement);
    if (groupNode === null) {
      renderGroup = false;
      closingRows = [];
      return;
    }
    void waitForExit(groupNode).then(() => {
      if (groupToken === token) {
        renderGroup = false;
        closingRows = [];
      }
    });
  });

  const activeChildren = $derived(row.expanded ? childRows : closingRows);
</script>

<div
  {...aria}
  bind:this={element}
  data-slot="tree-item"
  data-level={row.level}
  data-state={row.hasChildren ? (row.expanded ? "open" : "closed") : undefined}
  data-leaf={row.hasChildren ? "false" : "true"}
  data-selected={row.selected ? "true" : "false"}
  data-checked={tree.controller.checkable ? row.checked : undefined}
  data-disabled={row.disabled ? "true" : undefined}
  data-focused={row.focused ? "true" : "false"}
  data-loading={row.loadState === "loading" ? "true" : undefined}
  data-error={row.loadState === "error" ? "true" : undefined}
  data-cut={row.cut ? "true" : undefined}
  data-pending={row.pending ? "true" : undefined}
  style:--tree-level={row.level}
>
  <div data-slot="tree-item-row">{@render children?.()}</div>
  {#if (row.expanded || renderGroup) && row.hasChildren && tree.virtual !== true}
    <TreeGroup
      state={row.expanded ? "open" : "closing"}
      bind:element={groupElement}
    >
      {#each activeChildren as child (child.id)}
        {#if renderRow}{@render renderRow(child)}{/if}
      {/each}
    </TreeGroup>
  {/if}
</div>
