# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README_CN.md)

面向原生 JavaScript 的可编程无样式树形视图。`createTree` 构建带键行与嵌套分组，绑定键盘和指针交互层，并将所有视觉样式交由你的 CSS 控制。

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
npm i @zealakit/treeview-vanilla @zealakit/ui-engine@1.0.0-beta.1
```

引擎对等依赖必须为精确版本，因为内置核心会导入 `@zealakit/ui-engine/internal` 以支持可选的 F6 区域。

## Public API

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | 在 `root` 内创建树；纯编程式。 |
| `VanillaTreeOptions` | type | `TreeOptions` 加上 `renderRow`、`renderEmpty` 与 `onContextMenu`。 |
| `VanillaTreeHandle` | type | `controller`、`refresh`、`scrollToNode`、`destroy`。 |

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

`refresh()` 在外部变更后重新渲染；`scrollToNode(id, { focus: true })` 会展开懒加载祖先、滚动并聚焦；`destroy()` 移除所有元素、监听器及属性。

## Styling hooks

| 属性 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot="tree-item"` | row | 行容器。 |
| `data-level`, `--tree-level` | row | 缩进层级。 |
| `data-state="open\|closed"` | parent row | 展开状态。 |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | 状态。 |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | 交互部件。 |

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

行内渲染 `[data-slot="tree-item-row"]`，嵌套分组作为其兄弟节点 `[role="group"][data-slot="tree-group"]` 渲染。请为行设置样式，而非直接设置 treeitem。

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 图表方向；水平模式使用 Left/Right 控制层级。 |
| `draggable` | `boolean \| TreeDragConfig` | `false` | 接入引擎拖拽会话；配合 `drag-handle` 使用。 |
| `filterQuery` | `string` | `""` | 隐藏或高亮匹配行。 |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | 过滤呈现方式。 |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | 依据挂载元素解析方向。 |
| `animate` | `boolean` | `false` | 保持折叠分组直至 `waitForExit` 完成。 |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | 渲染窗口化虚拟切片。 |

## Agent Skill

请参阅 [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)。

## License

MIT © Zealakit
