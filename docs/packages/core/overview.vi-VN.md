# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

Nhân tree view headless không phụ thuộc framework, được dùng chung bởi mọi adapter `@zealakit/treeview-*`: mô hình dữ liệu, làm phẳng cây, chọn phần tử, check ba trạng thái, tải lười, quy tắc di chuyển, lưu trạng thái, ánh xạ bàn phím và thuộc tính ARIA.

> **Note**
>
> TreeView không thay thế cho một thư viện UI đầy đủ. Hãy dùng trực tiếp `@zealakit/treeview` khi bạn tự xây dựng renderer hoặc tích hợp framework; với React, Vue, Svelte hoặc Vanilla DOM, hãy dùng kèm adapter `@zealakit/treeview-*` tương ứng.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Export | Kiểu | Mô tả |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Tạo controller trạng thái cây headless. |
| `TreeOptions` | type | Cấu hình cho dữ liệu, chọn, check, tải lười và lọc. |
| `TreeController` | type | Controller với subscription trạng thái, lệnh điều khiển và prop getters. |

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
