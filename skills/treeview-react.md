# TreeView — React integration skill

Use the parts from `@zealakit/treeview-react`. They are headless: no colors, no layout.

1. Install `@zealakit/treeview-react`, `@zealakit/treeview`, React 18/19 and the peer
   `@zealakit/ui-engine@^1.0.0-beta.3`.
2. Render `<Tree {...treeOptions} renderRow={row}>` with `<TreeItems>{row}</TreeItems>`; return
   a `<TreeItem>` per row and put `<TreeItemLabel>`, `<TreeItemToggle>` and
   `<TreeItemCheckbox>` inside. `TreeItems` renders nested `role="group"` containers for you.
3. `useTree(options)` is available when you need the controller directly; it uses
   `useSyncExternalStore` and `useId`, so SSR ids match hydration.
4. Controlled fields (`expanded`, `selected`, `focused`, `checked`, `filterQuery`) only change
   after the prop updates; uncontrolled fields update immediately and then call `on*Change`.
5. `asChild` clones your element, merges `className`/`data-*`/ARIA and runs your handler first
   when `preventDefault()` was called.

Verify with `pnpm --filter @zealakit/treeview-react test` (includes the shared `TV-CT` contract)
and build the example with `pnpm --filter @zealakit/treeview-react-example build`.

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
