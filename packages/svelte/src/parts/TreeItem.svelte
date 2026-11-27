<script lang="ts" generics="T">
  import { escapeTreeKey, getRowAriaProps } from "@zealakit/treeview-core";
  import type { TreeRow } from "@zealakit/treeview-core";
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
  data-filter-match={tree.controller.isFilterMatch(row.id) ? "true" : undefined}
  data-filter-ancestor={tree.controller.isFilterAncestor(row.id) ? "true" : undefined}
  style:--tree-level={row.level}
>
  <div data-slot="tree-item-row">{@render children?.()}</div>
  {#if row.expanded && row.hasChildren && tree.virtual !== true}
    <TreeGroup>
      {#each childRows as child (child.id)}
        {#if renderRow}{@render renderRow(child)}{/if}
      {/each}
    </TreeGroup>
  {/if}
</div>
