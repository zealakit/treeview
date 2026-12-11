# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

面向 Vue 3.5+ 的无样式树形视图组件。`useTree` 管理框架无关的控制器；各部件渲染 ARIA 与 `data-*` 状态，视觉样式完全交由你掌控。

> **Note**
>
> TreeView 并非完整 UI 库的替代品。当设计系统的树难以重新定制样式，或需要无障碍键盘导航、三态勾选与懒加载而不想引入整套 UI 库时使用它。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

支持 Vue 3.5+（`@zealakit/ui-engine` `^1.0.0-beta.3`）。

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

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | 扁平或嵌套数据。 |
| `getId` | `(item) => TreeKey` | **required** | 稳定 id。 |
| `getChildren` | `(item) => T[] \| null` | — | 嵌套数据；`null` 标记懒加载分支。 |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | 选择模式。 |
| `checkable` | `boolean \| CheckableOptions` | — | 三态复选框。 |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | 受控或 `v-model:*` 字段。 |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | 支持中止的懒加载。 |
| `onMove` / `onRename` | callbacks | — | 乐观移动与内联重命名。 |
| `onContextMenu` | `(event) => void` | — | 触发 `{ id, ids, clientX, clientY }`。 |

## Parts

`TreeItems`（作用域插槽）、`TreeItem`、`TreeGroup`、`TreeItemIndent`、`TreeItemToggle`、`TreeItemCheckbox`、`TreeItemLabel`、`TreeItemStatus`、`TreeItemRenameInput`、`TreeItemRenameError`、`TreeItemAction`、`TreeEmpty`。不包含 `.vue` 单文件组件。

## Styling hooks

| 属性 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot` | 每个部件 | 稳定选择器。 |
| `--tree-level` | row | 缩进层级。 |
| `data-state="open\|closed"` | parent row | 展开状态。 |
| `data-selected`, `data-checked`, `data-focused` | row | 交互状态。 |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` 会用 `[data-slot="tree-item-row"]` 包裹插槽输出，并将 `TreeGroup` 作为兄弟节点。请为行设置样式，切勿为 treeitem 设置样式。

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 视图方向。 |
| `draggable` | `boolean \| TreeDragConfig` | `false` | 添加拖拽会话；搭配 `TreeItemDragHandle` 使用。 |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | 过滤输入。 |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | 过滤展示方式。 |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | RTL 支持。 |
| `animate` | `boolean` | `false` | 折叠动画状态。 |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | 窗口化行渲染。 |

## Agent Skill

参见 [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)。

## License

MIT © Zealakit
