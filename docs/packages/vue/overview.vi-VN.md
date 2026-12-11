# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Các thành phần tree view headless cho Vue 3.5+. `useTree` quản lý controller không phụ thuộc framework; các part render ARIA và trạng thái `data-*` để bạn tự do thiết kế giao diện.

> **Note**
>
> TreeView không thay thế cho một thư viện UI đầy đủ. Hãy dùng khi cây trong design system khó tùy biến — hoặc khi cần điều hướng bàn phím chuẩn trợ năng, check ba trạng thái và lazy loading mà không kéo theo cả UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Hỗ trợ Vue 3.5+ (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Dữ liệu phẳng hoặc lồng nhau. |
| `getId` | `(item) => TreeKey` | **required** | Id ổn định. |
| `getChildren` | `(item) => T[] \| null` | — | Dữ liệu lồng nhau; `null` đánh dấu nhánh lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Mô hình chọn. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ba trạng thái. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Các trường controlled hoặc `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Tải lười có hỗ trợ hủy request. |
| `onMove` / `onRename` | callbacks | — | Di chuyển lạc quan và đổi tên inline. |
| `onContextMenu` | `(event) => void` | — | Phát ra `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Không phát hành `.vue` SFC.

## Styling hooks

| Thuộc tính | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot` | mọi part | Bộ chọn ổn định. |
| `--tree-level` | row | Độ sâu thụt lề. |
| `data-state="open\|closed"` | parent row | Trạng thái mở/đóng. |
| `data-selected`, `data-checked`, `data-focused` | row | Trạng thái. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` bọc đầu ra slot trong `[data-slot="tree-item-row"]` và giữ `TreeGroup` làm sibling. Hãy style trên row, không style trên treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Hướng sơ đồ. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Thêm drag session; dùng kèm `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Đầu vào lọc. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Cách hiển thị lọc. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Hỗ trợ RTL. |
| `animate` | `boolean` | `false` | Trạng thái thu gọn có hiệu ứng. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Các row theo cửa sổ. |

## Agent Skill

Xem [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
