# TreeView — Svelte integration skill

Use `createTree` and the `.svelte` parts from `@zealakit/treeview-svelte` (Svelte 5 runes).

1. Install `@zealakit/treeview-svelte`, `@zealakit/treeview`, Svelte 5.20+ and the peer
   `@zealakit/ui-engine@^1.0.0-beta.1`.
2. `createTree` returns reactive `rows`, `rowCount`, `renamingId`, `focusedId`, `expandedIds`,
   `selectedIds` and `checkedIds`; pass `$props.id()` as the tree id for SSR.
3. Compose `<Tree>`, `<TreeItems>` with the `children(row)` snippet, then `<TreeItem>` and the
   label/toggle/checkbox parts. Groups are rendered recursively by `TreeItems`.
4. `bind:expanded`, `bind:selected` and `bind:checked` are `$bindable` props.
5. The parts expose the same `data-slot`, `data-*` and ARIA as the React and Vue adapters.

Verify with `pnpm --filter @zealakit/treeview-svelte test` (shared `TV-CT` contract) and build
the example with `pnpm --filter @zealakit/treeview-svelte-example build`.

## Phase 2 layout and interaction notes

- Target `[data-slot="tree-item-row"]` for row styling; keep the nested
  `[role="group"][data-slot="tree-group"]` outside the flex row. Use
  `orientation="horizontal"` for a branching diagram and style it through
  `[role="tree"][data-orientation="horizontal"]`.
- Enable pointer dragging with `draggable: true` and render a
  `[data-slot="tree-item-drag-handle"]` (React/Vue/Svelte export `TreeItemDragHandle`; vanilla uses
  `ctx.part("drag-handle", el)`). Style `data-drop-position` / `data-drop-valid` / `data-dragging`.
- Filtering: drive `filterQuery` and use `data-filter-match` / `data-filter-ancestor`; `dir="auto"`
  resolves RTL from the mounted element; `animate` adds `data-state="closing"` while exit runs.
