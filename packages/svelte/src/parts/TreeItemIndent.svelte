<script lang="ts">
  import type { TreePartProps } from "../tree-types.js";

  let { class: className }: TreePartProps = $props();
</script>

<span class={className} data-slot="tree-item-indent" aria-hidden="true"></span>
