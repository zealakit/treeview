<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    children,
    state = "open",
    element = $bindable(null),
  }: {
    children?: Snippet;
    state?: "open" | "closing";
    element?: HTMLElement | null;
  } = $props();
</script>

<div role="group" data-slot="tree-group" data-state={state} bind:this={element}>
  {@render children?.()}
</div>
