# TreeView — React integration skill

Use the parts from `@zealakit/treeview-react`. They are headless: no colors, no layout.

1. Install `@zealakit/treeview-react`, React 18/19 and the exact peer
   `@zealakit/ui-engine@1.0.0-beta.1`.
2. Render `<Tree {...treeOptions} renderRow={row}>` with `<TreeItems>{row}</TreeItems>`; return
   a `<TreeItem>` per row and put `<TreeItemLabel>`, `<TreeItemToggle>` and
   `<TreeItemCheckbox>` inside. `TreeItems` renders nested `role="group"` containers for you.
3. `useTree(options)` is available when you need the controller directly; it uses
   `useSyncExternalStore` and `useId`, so SSR ids match hydration.
4. Controlled fields (`expanded`, `selected`, `focused`) only change after the prop updates;
   uncontrolled fields update immediately and then call `on*Change`.
5. `asChild` clones your element, merges `className`/`data-*`/ARIA and runs your handler first
   when `preventDefault()` was called.

Verify with `pnpm --filter @zealakit/treeview-react test` (includes the shared `TV-CT` contract)
and build the example with `pnpm --filter @zealakit/treeview-react-example build`.
