<script lang="ts" generics="T">
  import { getTreeContext, setTreeContext } from "../tree-context.js";
  import type { TreeItemsProps } from "../tree-types.js";

  let { children }: TreeItemsProps<T> = $props();

  const context = getTreeContext<T>();
  setTreeContext<T>({
    ...context,
    get renderRow() {
      return children;
    },
  });

  const roots = $derived(context.tree.rows.filter((row) => row.level === 1));
</script>

{#each roots as row (row.id)}
  {@render children(row)}
{/each}
