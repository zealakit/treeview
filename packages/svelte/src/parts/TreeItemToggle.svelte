<script lang="ts">
  import { getRowContext } from "../tree-context.js";
  import type { TreePartProps } from "../tree-types.js";

  let { class: className, children }: TreePartProps = $props();

  const context = getRowContext<unknown>();
  const row = $derived(context.row);
</script>

<span
  class={className}
  data-slot="tree-item-toggle"
  aria-hidden="true"
  tabindex="-1"
  data-leaf={row.hasChildren ? "false" : "true"}
>
  {#if children}
    {@render children()}
  {:else}
    {row.hasChildren ? (row.expanded ? "▾" : "▸") : ""}
  {/if}
</span>
