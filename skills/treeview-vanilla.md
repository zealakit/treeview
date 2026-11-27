# TreeView — vanilla integration skill

Use `createTree(root, options)` from `@zealakit/treeview-vanilla`. The adapter is programmatic
only; it does not scan DOM attributes.

1. Install `@zealakit/treeview-vanilla` and the exact peer `@zealakit/ui-engine@1.0.0-beta.1`.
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
