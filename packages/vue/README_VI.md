# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/packages/vue/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/vue/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/vue/README_CN.md)

Các thành phần tree view headless cho Vue 3.5+. `useTree` quản lý controller không phụ thuộc framework; các part render ARIA và trạng thái `data-*` để bạn tự do thiết kế giao diện.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
npm i @zealakit/treeview-vue @zealakit/ui-engine@1.0.0-beta.1
```

Hỗ trợ Vue 3.5+. Peer của engine là phiên bản chính xác (`1.0.0-beta.1`).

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
| `getChildren` | `(item) => T[] \| null` | — | Dữ liệu con; `null` đánh dấu nhánh lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Mô hình chọn. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ba trạng thái. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Trường controlled hoặc `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Tải lazy kèm hỗ trợ abort. |
| `onMove` / `onRename` | callbacks | — | Di chuyển lạc quan và đổi tên trực tiếp. |
| `onContextMenu` | `(event) => void` | — | Phát `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Không phát hành file `.vue` SFC.

## Styling hooks

| Thuộc tính | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot` | every part | Selector ổn định. |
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

`TreeItem` bọc nội dung slot trong `[data-slot="tree-item-row"]` và giữ `TreeGroup` ở cấp sibling. Style trên row, không style trên treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Hướng sơ đồ. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Thêm phiên kéo thả; dùng kèm `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Chuỗi lọc. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Kiểu hiển thị lọc. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Hỗ trợ RTL. |
| `animate` | `boolean` | `false` | Trạng thái thu gọn có hiệu ứng. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Hàng ảo hóa theo cửa sổ. |

## Agent Skill

Xem [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
