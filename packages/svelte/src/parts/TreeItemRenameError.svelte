<script lang="ts">
  import { getRowDomId } from "@zealakit/treeview-core";
  import { getRowContext, getTreeContext } from "../tree-context.js";
  import type { TreePartProps } from "../tree-types.js";

  let { class: className, children }: TreePartProps = $props();

  const tree = getTreeContext<unknown>();
  const context = getRowContext<unknown>();
  const renameError = $derived(tree.tree.renameError);
  const errorId = $derived(
    `${getRowDomId(tree.treeId, context.row.id)}-error`,
  );
</script>

<span class={className} data-slot="tree-item-rename-error" id={errorId}>
  {#if children}
    {@render children()}
  {:else}
    {renameError}
  {/if}
</span>
