# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/packages/core/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/core/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/core/README_CN.md)

Framework-free headless tree view kernel shared by every `@zealakit/treeview-*` adapter: data model, flattening, selection, tri-state checks, lazy loading, move rules, persistence, keyboard mapping, and ARIA props.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use `@zealakit/treeview` directly when building a custom renderer or framework integration; for React, Vue, Svelte, or Vanilla DOM, pair it with the corresponding `@zealakit/treeview-*` adapter.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Export | Type | Description |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Creates the headless tree state controller. |
| `TreeOptions` | type | Configuration options for items, selection, checks, lazy loading, and filtering. |
| `TreeController` | type | Imperative controller with state subscription, commands, and prop getters. |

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
