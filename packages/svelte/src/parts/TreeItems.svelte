<script lang="ts" generics="T">
  import type { TreeRow } from "@zealakit/treeview";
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

  const roots = $derived(virtual ? [] : context.tree.getChildRows(null));
  const range = $derived.by(() => {
    if (!virtual) return null;
    void context.tree.version;
    return context.controller.getVirtualRange(scrollTop, viewport);
  });
  const windowRows = $derived.by(() => {
    if (range === null) return [];
    void context.tree.version;
    const out: TreeRow<T>[] = [];
    const end = Math.min(range.end, context.tree.rowCount);
    for (let i = range.start; i < end; i += 1) {
      const row = context.controller.getRowAt(i);
      if (row !== null) out.push(row);
    }
    return out;
  });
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
