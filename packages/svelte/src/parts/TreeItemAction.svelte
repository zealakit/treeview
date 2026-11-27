<script lang="ts">
  import type { TreeItemActionProps } from "../tree-types.js";

  let { class: className, children, onclick }: TreeItemActionProps = $props();
</script>

<button
  type="button"
  tabindex="-1"
  class={className}
  data-slot="tree-item-action"
  {onclick}
>
  {@render children?.()}
</button>
