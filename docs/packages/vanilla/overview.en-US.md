# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

Programmatic headless tree view for vanilla JavaScript. `createTree` builds keyed rows and nested groups, wires the keyboard and pointer layer, and leaves every visual decision to your CSS.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Export | Type | Description |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Builds the tree inside `root`; programmatic only. |
| `VanillaTreeOptions` | type | `TreeOptions` plus `renderRow`, `renderEmpty` and `onContextMenu`. |
| `VanillaTreeHandle` | type | `controller`, `refresh`, `scrollToNode`, `destroy`. |

## Usage

```ts
import { createTree } from "@zealakit/treeview-vanilla";

const tree = createTree(document.querySelector("#tree")!, {
  items: folders,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["docs"],
  renderRow: (row, element, ctx) => {
    const toggle = document.createElement("span");
    toggle.textContent = row.expanded ? "▾" : "▸";
    element.append(toggle);
    ctx.part("toggle", toggle);

    const label = document.createElement("span");
    label.textContent = row.item.name;
    element.append(label);
    ctx.part("label", label);
  },
});
```

## Lifecycle

`refresh()` re-renders after an external change; the tree already re-renders when controller state changes. `scrollToNode(id, { focus: true })` reveals lazy ancestors, scrolls and focuses. `destroy()` removes every element, listener and attribute the tree added.

## Styling hooks

| Attribute | Where | Purpose |
| --- | --- | --- |
| `data-slot="tree-item"` | row | Row container. |
| `data-level`, `--tree-level` | row | Depth for indentation. |
| `data-state="open\|closed"` | parent row | Expansion. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | State. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | Interactive parts. |

## Vietnamese messages

```ts
createTree(root, {
  messages: {
    loading: (label) => `Đang tải ${label}`,
    loadError: (label, error) => `Không tải được ${label}. ${error}`,
  },
  // ...the rest of the options
});
```

## Layout and orientation

Rows render `[data-slot="tree-item-row"]` and nested groups render `[role="group"][data-slot="tree-group"]` as its sibling. Style the row, never the treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Diagram direction; horizontal uses Left/Right for depth. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Wires engine drag sessions; render a `drag-handle` part for a grip. |
| `filterQuery` | `string` | `""` | Hide or highlight matching rows. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Filter presentation. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Resolves against the mounted element. |
| `animate` | `boolean` | `false` | Keeps a collapsing group until `waitForExit` settles. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Renders a windowed flat slice. |

## Agent Skill

See [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
