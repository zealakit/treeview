# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/README_CN.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

面向 React、Vue、Svelte 和原生 JavaScript 的无障碍、零依赖 headless 树视图原语。当设计系统的树难以定制，或需要键盘导航、三态复选框、过滤、拖放和懒加载而不想引入完整 UI 套件时使用它。

- 一个与框架无关的核心：模型、扁平化、选择、检查、拖放规则、过滤、虚拟化。
- 四个适配器：React、Vue、Svelte 和可编程的 vanilla API。
- 一套行结构：每个 `[role="treeitem"]` 内都有 `[data-slot="tree-item-row"]`，嵌套 group 是其兄弟节点。

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Packages

| Package | Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/treeview` | 无框架内核 | [README](https://github.com/zealakit/treeview/blob/main/packages/core/README.md) |
| `@zealakit/treeview-react` | React 18/19 | [README](https://github.com/zealakit/treeview/blob/main/packages/react/README.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [README](https://github.com/zealakit/treeview/blob/main/packages/vue/README.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [README](https://github.com/zealakit/treeview/blob/main/packages/svelte/README.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [README](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README.md) |

每个适配器都搭配 `@zealakit/treeview` 与 `@zealakit/ui-engine`（`^1.0.0-beta.2`），也可以直接安装 `@zealakit/treeview` + `@zealakit/ui-engine` 进行 headless 使用。

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

每一行都有一个内容包装器，嵌套 group 位于包装器之外。你的 CSS 必须针对以下结构：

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

把 `display: flex` 放在行上，绝不要放在 treeitem 上。垂直模式下各行堆叠；使用 `orientation="horizontal"` 时 treeitem 变为水平 flex 容器，group 在行下方堆叠，形成分支图。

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

每个示例都是可运行的四模式 showcase（垂直、水平、文件夹结构和交互式拖放）：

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
