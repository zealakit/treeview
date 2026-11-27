<script lang="ts">
  import { escapeTreeKey } from "@zealakit/treeview-core";
  import { getRowContext, getTreeContext } from "../tree-context.js";
  import type { TreePartProps } from "../tree-types.js";

  let { class: className, children }: TreePartProps = $props();

  const tree = getTreeContext<unknown>();
  const context = getRowContext<unknown>();
  const row = $derived(context.row);
  const labelId = $derived(`${tree.treeId}-l-${escapeTreeKey(row.id)}`);
</script>

<span class={className} data-slot="tree-item-label" id={labelId}>
  {@render children?.()}
</span>
