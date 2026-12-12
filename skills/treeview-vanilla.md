# TreeView — vanilla integration skill

Use `createTree(root, options)` from `@zealakit/treeview-vanilla`. The adapter is programmatic
only; it does not scan DOM attributes.

1. Install `@zealakit/treeview-vanilla`, `@zealakit/treeview` and the peer `@zealakit/ui-engine@^1.0.0-beta.3`.
2. Create the tree with `renderRow(row, element, ctx)`. Call `ctx.part(name, el)` for
   `toggle`, `checkbox`, `label`, `status`, `action`, `rename-input` and `rename-error`.
3. Own the CSS: style `[data-slot="tree-item"]`, `data-selected`, `data-checked`,
   `data-state`, `data-cut` and the `--tree-level` variable.
4. Use `handle.controller` for imperative calls (`expand`, `scrollToNode`, `snapshot`), and
   `handle.destroy()` when the view unmounts.
5. Lazy branches come from returning `null` in `getChildren` and passing `loadChildren`; the
   adapter aborts in-flight requests on collapse/destroy.

Verify with `pnpm --filter @zealakit/treeview-vanilla test` and build the example with
`pnpm --filter @zealakit/treeview-vanilla-example build`.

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
