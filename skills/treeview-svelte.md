# TreeView — Svelte integration skill

Use `createTree` and the `.svelte` parts from `@zealakit/treeview-svelte` (Svelte 5 runes).

1. Install `@zealakit/treeview-svelte`, Svelte 5.20+ and the exact peer
   `@zealakit/ui-engine@1.0.0-beta.1`.
2. `createTree` returns reactive `rows`, `rowCount`, `renamingId`, `focusedId`, `expandedIds`,
   `selectedIds` and `checkedIds`; pass `$props.id()` as the tree id for SSR.
3. Compose `<Tree>`, `<TreeItems>` with the `children(row)` snippet, then `<TreeItem>` and the
   label/toggle/checkbox parts. Groups are rendered recursively by `TreeItems`.
4. `bind:expanded`, `bind:selected` and `bind:checked` are `$bindable` props.
5. The parts expose the same `data-slot`, `data-*` and ARIA as the React and Vue adapters.

Verify with `pnpm --filter @zealakit/treeview-svelte test` (shared `TV-CT` contract) and build
the example with `pnpm --filter @zealakit/treeview-svelte-example build`.
