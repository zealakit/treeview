# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Headless tree view parts for Vue 3.5+. `useTree` owns the framework-free controller; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Vue 3.5+ is supported (`@zealakit/ui-engine` `^1.0.0-beta.3`).

## Quick start

```vue
<script setup lang="ts">
import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-vue";
</script>

<template>
  <Tree
    aria-label="Files"
    :items="items"
    :get-id="(item) => item.id"
    :get-text-value="(item) => item.name"
    :get-children="(item) => item.children ?? []"
    :default-expanded="['docs']"
  >
    <TreeItems v-slot="{ row: item }">
      <TreeItem :row="item">
        <TreeItemToggle />
        <TreeItemLabel>{{ item.item.name }}</TreeItemLabel>
      </TreeItem>
    </TreeItems>
  </Tree>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flat or nested data. |
| `getId` | `(item) => TreeKey` | **required** | Stable id. |
| `getChildren` | `(item) => T[] \| null` | — | Nested data; `null` marks a lazy branch. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Selection model. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-state checkboxes. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Controlled or `v-model:*` fields. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy loading with abort support. |
| `onMove` / `onRename` | callbacks | — | Optimistic move and inline rename. |
| `onContextMenu` | `(event) => void` | — | Emits `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. No `.vue` SFCs are shipped.

## Styling hooks

| Attribute | Where | Purpose |
| --- | --- | --- |
| `data-slot` | every part | Stable selector. |
| `--tree-level` | row | Indentation depth. |
| `data-state="open\|closed"` | parent row | Expansion. |
| `data-selected`, `data-checked`, `data-focused` | row | State. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` wraps its slot output in `[data-slot="tree-item-row"]` and keeps `TreeGroup` as a sibling. Style the row, never the treeitem.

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

## Agent Skill

See [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
