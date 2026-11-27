<script lang="ts">
  import { getRowContext } from "../tree-context.js";
  import type { TreePartProps } from "../tree-types.js";

  let { class: className, children }: TreePartProps = $props();

  const context = getRowContext<unknown>();
  const row = $derived(context.row);
  const state = $derived(
    row.loadState === "loading"
      ? "loading"
      : row.loadState === "error"
        ? "error"
        : undefined,
  );
</script>

<span class={className} data-slot="tree-item-status" data-state={state}>
  {@render children?.()}
</span>
