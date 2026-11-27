<script lang="ts" generics="T">
  import { getTreeContext, setTreeContext } from "../tree-context.js";
  import type { TreeItemsProps } from "../tree-types.js";

  let { children }: TreeItemsProps<T> = $props();

  const context = getTreeContext<T>();
  const virtual = $derived(context.controller.virtualize !== undefined);
  setTreeContext<T>({
    tree: context.tree,
    controller: context.controller,
    treeId: context.treeId,
    registerRow: context.registerRow,
    getRowElement: context.getRowElement,
    get virtual() {
      return virtual;
    },
    get renderRow() {
      return children;
    },
  });

  let host = $state<HTMLElement | null>(null);
  let scrollTop = $state(0);
  let viewport = $state(600);

  $effect(() => {
    if (!virtual) return;
    const scroller = host?.parentElement;
    if (scroller === null || scroller === undefined) return;
    const update = (): void => {
      scrollTop = scroller.scrollTop;
      viewport = scroller.clientHeight > 0 ? scroller.clientHeight : 600;
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    observer?.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  });

  const roots = $derived(context.tree.rows.filter((row) => row.level === 1));
  const range = $derived(
    virtual ? context.controller.getVirtualRange(scrollTop, viewport) : null,
  );
  const windowRows = $derived(
    range === null
      ? []
      : context.tree.rows.filter(
          (row) => row.index >= range.start && row.index < range.end,
        ),
  );
</script>

{#if range !== null}
  <div
    bind:this={host}
    data-slot="tree-virtual-spacer"
    style:height={`${range.totalSize}px`}
  >
    <div
      data-slot="tree-virtual-inner"
      style:transform={`translateY(${range.offsetTop}px)`}
    >
      {#each windowRows as row (row.id)}
        {@render children(row)}
      {/each}
    </div>
  </div>
{:else}
  {#each roots as row (row.id)}
    {@render children(row)}
  {/each}
{/if}
