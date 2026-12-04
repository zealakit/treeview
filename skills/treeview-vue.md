# TreeView — Vue integration skill

Use `useTree` and the component parts from `@zealakit/treeview-vue`. The package ships no `.vue`
SFCs; parts are `defineComponent` + `h()`.

1. Install `@zealakit/treeview-vue`, `@zealakit/treeview`, Vue 3.5+ and the peer
   `@zealakit/ui-engine@^1.0.0-beta.1`.
2. Render `<Tree>` with the tree options and a `renderRow` slot/render function; `<TreeItems>`
   provides the default scoped slot `#default="{ row }"`.
3. Use `useTree(options)` when you need the controller; it uses `useId()` for deterministic SSR
   ids and `onScopeDispose` for cleanup.
4. `v-model:expanded`, `v-model:selected` and `v-model:checked` map to the controlled fields.
5. Bind `asChild` through `cloneVNode`; user handlers run first when `preventDefault()` was
   called.

Verify with `pnpm --filter @zealakit/treeview-vue test` (shared `TV-CT` contract) and build the
example with `pnpm --filter @zealakit/treeview-vue-example build`.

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
