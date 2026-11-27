<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { readonly children?: Snippet | undefined } = $props();
</script>

<span
  data-slot="tree-item-drag-handle"
  data-zealakit-gesture-handle="treeview"
  aria-hidden="true"
>
  {#if children}
    {@render children()}
  {:else}
    ⠿
  {/if}
</span>
