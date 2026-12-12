# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

面向原生 JavaScript 的可编程无样式树形视图。`createTree` 构建带键的行与嵌套分组，接管键盘与指针交互，并将所有视觉样式交给你的 CSS。

> **Note**
>
> TreeView 并非完整 UI 库的替代品。当设计系统的树难以重新定制样式，或需要无障碍键盘导航、三态勾选与懒加载而不想引入整套 UI 库时使用它。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | 在 `root` 内构建树；仅支持编程式调用。 |
| `VanillaTreeOptions` | type | `TreeOptions` 加上 `renderRow`、`renderEmpty` 与 `onContextMenu`。 |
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

`refresh()` 在外部变更后重新渲染；控制器状态变化时树会自动重绘。`scrollToNode(id, { focus: true })` 会展开懒加载祖先、滚动并聚焦。`destroy()` 会移除树添加的所有元素、监听器与属性。

## Styling hooks

| 属性 | 位置 | 用途 |
| --- | --- | --- |
| `data-slot="tree-item"` | row | 行容器。 |
| `data-level`, `--tree-level` | row | 缩进层级。 |
| `data-state="open\|closed"` | parent row | 展开状态。 |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | 交互状态。 |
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

行会渲染 `[data-slot="tree-item-row"]`，嵌套分组渲染 `[role="group"][data-slot="tree-group"]` 作为其兄弟节点。请为行设置样式，切勿为 treeitem 设置样式。

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 视图方向；横向模式使用 Left/Right 控制层级。 |
| `draggable` | `boolean \| TreeDragConfig` | `false` | 连接引擎拖拽会话；渲染 `drag-handle` 部件作为手柄。 |
| `filterQuery` | `string` | `""` | 隐藏或高亮匹配行。 |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | 过滤展示方式。 |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | 根据挂载元素解析方向。 |
| `animate` | `boolean` | `false` | 保持折叠中分组直至 `waitForExit` 完成。 |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | 渲染窗口化扁平切片。 |

## Agent Skill

参见 [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)。

## License

MIT © Zealakit
