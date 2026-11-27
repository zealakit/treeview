<script lang="ts">
  import { getTreeContext } from "../tree-context.js";
  import type { TreeEmptyProps } from "../tree-types.js";

  let { class: className, children }: TreeEmptyProps = $props();

  const tree = getTreeContext<unknown>();
</script>

{#if tree.tree.rowCount === 0}
  <div class={className} data-slot="tree-empty">
    {@render children?.()}
  </div>
{:else}
  <span hidden></span>
{/if}
