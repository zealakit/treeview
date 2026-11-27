# TreeView — Vue integration skill

Use `useTree` and the component parts from `@zealakit/treeview-vue`. The package ships no `.vue`
SFCs; parts are `defineComponent` + `h()`.

1. Install `@zealakit/treeview-vue`, Vue 3.5+ and the exact peer
   `@zealakit/ui-engine@1.0.0-beta.1`.
2. Render `<Tree>` with the tree options and a `renderRow` slot/render function; `<TreeItems>`
   provides the default scoped slot `#default="{ row }"`.
3. Use `useTree(options)` when you need the controller; it uses `useId()` for deterministic SSR
   ids and `onScopeDispose` for cleanup.
4. `v-model:expanded`, `v-model:selected` and `v-model:checked` map to the controlled fields.
5. Bind `asChild` through `cloneVNode`; user handlers run first when `preventDefault()` was
   called.

Verify with `pnpm --filter @zealakit/treeview-vue test` (shared `TV-CT` contract) and build the
example with `pnpm --filter @zealakit/treeview-vue-example build`.
