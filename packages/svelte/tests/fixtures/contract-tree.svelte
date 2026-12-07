<script lang="ts">
  import {
    Tree,
    TreeEmpty,
    TreeItem,
    TreeItemCheckbox,
    TreeItemLabel,
    TreeItemRenameInput,
    TreeItemToggle,
    TreeItems,
  } from "../../dist/index.js";
  import type { TreeController } from "../../dist/index.js";

  type Item = {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly Item[];
    readonly disabled?: boolean;
    readonly lazy?: boolean;
  };

  type Props = {
    items: readonly Item[];
    defaultExpanded?: readonly string[];
    selectionMode?: "none" | "single" | "multiple";
    checkable?: boolean;
    checked?: readonly string[];
    onCheckedChange?: (ids: readonly (string | number)[]) => void;
    draggable?: boolean;
    filterQuery?: string;
    onRename?: (id: string, name: string) => boolean;
    validateName?: (name: string) => string | null;
    loadChildren?: (id: string) => Promise<readonly Item[]>;
    onContextMenu?: (event: {
      id: string;
      ids: readonly string[];
    }) => void;
    onController?: (controller: TreeController<Item>) => void;
  };

  let {
    items,
    defaultExpanded,
    selectionMode,
    checkable,
    checked,
    onCheckedChange,
    draggable,
    filterQuery,
    onRename,
    validateName,
    loadChildren,
    onContextMenu,
    onController,
  }: Props = $props();
</script>

<Tree
  {items}
  getId={(item: Item) => item.id}
  getTextValue={(item: Item) => item.label}
  getChildren={(item: Item) =>
    item.lazy === true ? null : (item.children ?? [])}
  isDisabled={(item: Item) => item.disabled === true}
  checkable={checkable === true ? true : undefined}
  {checked}
  {onCheckedChange}
  {selectionMode}
  {defaultExpanded}
  {draggable}
  {filterQuery}
  {onRename}
  {validateName}
  {onContextMenu}
  {onController}
  loadChildren={loadChildren === undefined
    ? undefined
    : async (id: string) => loadChildren(id)}
  aria-label="Contract tree"
>
  <TreeItems>
    {#snippet children(row)}
      <TreeItem {row}>
        <TreeItemToggle />
        {#if checkable === true}
          <TreeItemCheckbox />
        {/if}
        <TreeItemLabel>{row.item.label}</TreeItemLabel>
        {#if row.renaming}
          <TreeItemRenameInput />
        {/if}
      </TreeItem>
    {/snippet}
  </TreeItems>
  <TreeEmpty>Nothing here</TreeEmpty>
</Tree>
