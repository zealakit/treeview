# Zealakit TreeView

Accessible, zero-dependency headless tree view primitives for React, Vue, Svelte and vanilla
JavaScript. Use it when your design system's tree is hard to restyle, or when you need keyboard
navigation, tri-state checks and lazy loading without a full UI kit.

- One framework-free core: data model, flattening, selection, checks, lazy loading, move rules.
- Four adapters: React, Vue, Svelte and a programmatic vanilla API.
- Styling is yours: structural `data-*` hooks and a `--tree-level` variable only.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Packages

| Package | Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/treeview-react` | React 18/19 | [README](https://github.com/zealakit/treeview/blob/main/packages/react/README.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [README](https://github.com/zealakit/treeview/blob/main/packages/vue/README.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [README](https://github.com/zealakit/treeview/blob/main/packages/svelte/README.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [README](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README.md) |

Every package installs independently and shares one exact peer,
`@zealakit/ui-engine@1.0.0-beta.1`.

## Installation

```bash
npm i @zealakit/treeview-react @zealakit/ui-engine@1.0.0-beta.1
npm i @zealakit/treeview-vue @zealakit/ui-engine@1.0.0-beta.1
npm i @zealakit/treeview-svelte @zealakit/ui-engine@1.0.0-beta.1
npm i @zealakit/treeview-vanilla @zealakit/ui-engine@1.0.0-beta.1
```

## Examples

Each example is a runnable integration reference:

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Vanilla integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [React integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Vue integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Svelte integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
