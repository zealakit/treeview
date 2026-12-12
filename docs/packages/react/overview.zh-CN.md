# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

面向 React 的无样式树形视图组件。`useTree` 管理框架无关的控制器；各部件渲染 ARIA 与 `data-*` 状态，视觉样式完全交由你掌控。

> **Note**
>
> TreeView 并非完整 UI 库的替代品。当设计系统的树难以重新定制样式，或需要无障碍键盘导航、三态勾选与懒加载而不想引入整套 UI 库时使用它。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

支持 React 18 和 19（`@zealakit/ui-engine` `^1.0.0-beta.3`）。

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

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | 扁平或嵌套数据。 |
| `getId` | `(item) => TreeKey` | **required** | 稳定 id。 |
| `getChildren` | `(item) => T[] \| null` | — | 嵌套数据；`null` 标记懒加载分支。 |
| `getParentId` | `(item) => TreeKey \| null` | — | 扁平数据，替代 `getChildren`。 |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | 选择模式。 |
| `checkable` | `boolean \| CheckableOptions` | — | 三态复选框；强制 `selectionMode: "none"`。 |
| `defaultExpanded` | `TreeKey[]` | `[]` | 非受控展开状态。 |
| `expanded` | `TreeKey[]` | — | 受控展开状态。 |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | 支持 `AbortSignal` 的懒加载。 |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | 返回 `false` 以回滚乐观移动。 |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | 启用 F2/内联重命名。 |
| `renderRow` | `(row) => ReactNode` | **required** | 用于嵌套重写的行内容。 |
| `onController` | `(controller) => void` | — | 获取控制器以进行命令式调用。 |
| `...` | tree options | — | 选择、焦点、勾选、消息与区域选项会透传至内核。 |

## Parts

`TreeItems`（render prop）、`TreeItem`、`TreeGroup`、`TreeItemIndent`、`TreeItemToggle`、`TreeItemCheckbox`、`TreeItemLabel`、`TreeItemStatus`、`TreeItemRenameInput`、`TreeItemRenameError`、`TreeItemAction`、`TreeEmpty`。每个部件都支持 `asChild`，优先执行用户事件处理器并保留 `data-slot` 钩子。

## Styling hooks

| 属性 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot` | 每个部件 | 稳定选择器。 |
| `--tree-level` | row | 缩进层级。 |
| `data-state="open\|closed"` | parent row | 展开状态。 |
| `data-selected`, `data-checked`, `data-focused` | row | 交互状态。 |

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

`TreeItem` 会用 `[data-slot="tree-item-row"]` 包裹其子元素，并将 `<TreeGroup>` 作为兄弟节点。请为行设置样式，切勿为 treeitem 设置样式。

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

`TreeItemDragHandle` 渲染无障碍拖拽手柄。

## Agent Skill

参见 [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)。

## License

MIT © Zealakit
