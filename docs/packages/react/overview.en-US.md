# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Headless tree view parts for React. `useTree` owns the framework-free controller; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

React 18 and 19 are supported (`@zealakit/ui-engine` `^1.0.0-beta.3`).

## Quick start

```tsx
import {
  Tree,
  TreeItems,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
} from "@zealakit/treeview-react";

const row = (item) => (
  <TreeItem row={item} key={String(item.id)}>
    <TreeItemToggle />
    <TreeItemLabel>{item.item.name}</TreeItemLabel>
  </TreeItem>
);

<Tree
  aria-label="Files"
  items={items}
  getId={(item) => item.id}
  getTextValue={(item) => item.name}
  getChildren={(item) => item.children ?? []}
  defaultExpanded={["docs"]}
  renderRow={row}
>
  <TreeItems>{row}</TreeItems>
</Tree>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flat or nested data. |
| `getId` | `(item) => TreeKey` | **required** | Stable id. |
| `getChildren` | `(item) => T[] \| null` | — | Nested data; `null` marks a lazy branch. |
| `getParentId` | `(item) => TreeKey \| null` | — | Flat data instead of `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Selection model. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-state checkboxes; forces `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Uncontrolled expansion. |
| `expanded` | `TreeKey[]` | — | Controlled expansion. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy loading with `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | Return `false` to revert an optimistic move. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Enables F2/inline rename. |
| `renderRow` | `(row) => ReactNode` | **required** | Row content for nested rewrites. |
| `onController` | `(controller) => void` | — | Receive the controller for imperative calls. |
| `...` | tree options | — | Selection, focus, checks, messages and region options are forwarded to the core. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Every part supports `asChild`, forwards user handlers first and keeps `data-slot` hooks.

## Styling hooks

| Attribute | Where | Purpose |
| --- | --- | --- |
| `data-slot` | every part | Stable selector. |
| `--tree-level` | row | Indentation depth. |
| `data-state="open\|closed"` | parent row | Expansion. |
| `data-selected`, `data-checked`, `data-focused` | row | State. |

## Vietnamese messages

```tsx
<Tree
  messages={{
    loading: (label) => `Đang tải ${label}`,
    moveRejected: (label, reason) => `Không thể di chuyển ${label}. ${reason}`,
  }}
  /* ... */
/>
```

## Layout and orientation

`TreeItem` renders `[data-slot="tree-item-row"]` around its children and keeps `<TreeGroup>` as a sibling. Style the row, never the treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Diagram direction. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Adds drag sessions; pair with `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Filtering input. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Filter presentation. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | RTL support. |
| `animate` | `boolean` | `false` | Animated collapse state. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Windowed rows. |

`TreeItemDragHandle` renders the accessible drag grip.

## Agent Skill

See [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
