# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Accessible, zero-dependency headless tree view primitives for React, Vue, Svelte and vanilla JavaScript. Use it when your design system's tree is hard to restyle, or when you need keyboard navigation, tri-state checks, filtering, drag and drop and lazy loading without a full UI kit.

- One framework-free core: model, flattening, selection, checks, drag rules, filters, virtualization.
- Four adapters: React, Vue, Svelte and a programmatic vanilla API.
- One row recipe: `[data-slot="tree-item-row"]` inside every `[role="treeitem"]`, with the nested group as its sibling.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Packages

| Package | Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/treeview` | Framework-free core | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) |

Every adapter pairs with `@zealakit/treeview` and `@zealakit/ui-engine` (`^1.0.0-beta.3`), or you can install `@zealakit/treeview` + `@zealakit/ui-engine` directly for headless usage.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Every row renders a content wrapper and keeps the nested group outside it. This is the structure your CSS must target:

```html
<div role="treeitem" data-slot="tree-item" data-level="1" data-state="open" data-orientation="vertical">
  <div data-slot="tree-item-row">
    <span data-slot="tree-item-toggle"></span>
    <span data-slot="tree-item-label">Documents</span>
  </div>
  <div role="group" data-slot="tree-group" data-state="open">
    <div role="treeitem" data-slot="tree-item" data-level="2">…</div>
  </div>
</div>
```

Put `display: flex` on the row, never on the treeitem. In vertical mode rows stack; in `orientation="horizontal"` the treeitem itself becomes a horizontal flex container and the group stacks below the row, producing a branching diagram.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding-inline-start: calc((var(--tree-level) - 1) * 1.25rem + 0.5rem);
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.5rem;
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-group"] {
  display: flex;
  flex-direction: column;
}
```

## Phase 2 capabilities

| Feature | Option or hook | Markup |
| --- | --- | --- |
| Horizontal layout | `orientation="horizontal"` | `aria-orientation`, `data-orientation` on the tree |
| Pointer drag and drop | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Filtering | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` on the tree when explicit |
| Animated collapse | `animate` | group `data-state="closing"` until the exit ends |
| Virtualization | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Each example is a runnable four-case showcase (vertical, horizontal, folder structure and interactive drag-and-drop):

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
