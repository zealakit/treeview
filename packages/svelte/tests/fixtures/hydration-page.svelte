<script lang="ts">
  import {
    Tree,
    TreeItem,
    TreeItemLabel,
    TreeItemToggle,
    TreeItems,
  } from "../../dist/index.js";

  type Item = {
    readonly id: string;
    readonly label: string;
    readonly children?: readonly Item[];
  };

  const items: readonly Item[] = [
    {
      id: "a",
      label: "Alpha",
      children: [
        { id: "a1", label: "Báo cáo" },
        { id: "a2", label: "Đơn" },
      ],
    },
    { id: "b", label: "Beta" },
  ];
</script>

<Tree
  {items}
  getId={(item: Item) => item.id}
  getTextValue={(item: Item) => item.label}
  getChildren={(item: Item) => item.children ?? []}
  defaultExpanded={["a"]}
  aria-label="Files"
>
  <TreeItems>
    {#snippet children(row)}
      <TreeItem {row}>
        <TreeItemToggle />
        <TreeItemLabel>{row.item.label}</TreeItemLabel>
      </TreeItem>
    {/snippet}
  </TreeItems>
</Tree>
