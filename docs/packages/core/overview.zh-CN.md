# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

与所有 `@zealakit/treeview-*` 适配器共享的无框架无样式树形视图内核：数据模型、扁平化、选择、三态勾选、懒加载、移动规则、持久化、键盘映射与 ARIA 属性。

> **Note**
>
> TreeView 并非完整 UI 库的替代品。在构建自定义渲染器或框架集成时可直接使用 `@zealakit/treeview`；若使用 React、Vue、Svelte 或 Vanilla DOM，请搭配对应的 `@zealakit/treeview-*` 适配器。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | 创建无样式树状态控制器。 |
| `TreeOptions` | type | 数据项、选择、勾选、懒加载与过滤的配置选项。 |
| `TreeController` | type | 提供状态订阅、命令与属性获取器的控制器。 |

## Usage

```ts
import { createTreeController } from "@zealakit/treeview";

const controller = createTreeController({
  items: [
    { id: "docs", name: "Documents", children: [{ id: "readme", name: "README.md" }] },
  ],
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["docs"],
});

const snapshot = controller.getSnapshot();
console.log(snapshot.rows.map((row) => row.id));
```
