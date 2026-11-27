<script lang="ts">
  import { getRowContext } from "../tree-context.js";
  import type { TreePartProps } from "../tree-types.js";

  let { class: className, children }: TreePartProps = $props();

  const context = getRowContext<unknown>();
  const row = $derived(context.row);
</script>

<span
  class={className}
  data-slot="tree-item-checkbox"
  aria-hidden="true"
  data-state={row.checked}
>
  {#if children}
    {@render children()}
  {:else}
    {row.checked === "checked"
      ? "☑"
      : row.checked === "indeterminate"
        ? "◪"
        : "☐"}
  {/if}
</span>
