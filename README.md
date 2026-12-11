# Zealakit TreeView

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) · [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) · [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) · [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) · [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) · [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

Accessible, zero-dependency headless tree view primitives for React, Vue, Svelte, and vanilla JavaScript.

Status: **`1.0.0-beta.3` — beta release.**

> **Note**
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Highlights

- **Framework-free core**: `@zealakit/treeview` handles the data model, flattening, selection, tri-state checks, drag rules, filtering, and virtualization.
- **Four adapters**: React, Vue, Svelte, and a programmatic vanilla API.
- **One row recipe**: `[data-slot="tree-item-row"]` inside every `[role="treeitem"]`, with the nested group as its sibling.

## Quick Install

```bash
# With a framework adapter (3-piece install: core + adapter + engine)
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine

# Headless core only
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Packages

- [`@zealakit/treeview`](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) — Framework-free core.
- [`@zealakit/treeview-vanilla`](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) — Vanilla JS / TS adapter.
- [`@zealakit/treeview-react`](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) — React 18 / 19 adapter.
- [`@zealakit/treeview-vue`](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) — Vue 3.5+ adapter.
- [`@zealakit/treeview-svelte`](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) — Svelte 5 adapter.

## Specs

- [Specs Index](https://github.com/zealakit/treeview/blob/main/docs/specs/README.md)

---

### 👉 [Read full documentation](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/treeview/blob/main/LICENSE).
