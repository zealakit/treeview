# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Các thành phần tree view headless cho Svelte 5. `createTree` bọc controller không phụ thuộc framework bằng runes; các part render ARIA và trạng thái `data-*` để bạn tự do thiết kế giao diện.

> **Note**
>
> TreeView không thay thế cho một thư viện UI đầy đủ. Hãy dùng khi cây trong design system khó tùy biến — hoặc khi cần điều hướng bàn phím chuẩn trợ năng, check ba trạng thái và lazy loading mà không kéo theo cả UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Hỗ trợ Svelte 5.20+ (`@zealakit/ui-engine` `^1.0.0-beta.3`).

## Quick start

```svelte
<script lang="ts">
  import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-svelte";
</script>

<Tree
  aria-label="Files"
  items={items}
  getId={(item) => item.id}
  getTextValue={(item) => item.name}
  getChildren={(item) => item.children ?? []}
  defaultExpanded={["docs"]}
>
  <TreeItems>
    {#snippet children(row: TreeRow<Item>)}
      <TreeItem {row}>
        <TreeItemToggle />
        <TreeItemLabel>{row.item.name}</TreeItemLabel>
      </TreeItem>
    {/snippet}
  </TreeItems>
</Tree>
```

## Props

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Dữ liệu phẳng hoặc lồng nhau. |
| `getId` | `(item) => TreeKey` | **required** | Id ổn định. |
| `getChildren` | `(item) => T[] \| null` | — | Dữ liệu lồng nhau; `null` đánh dấu nhánh lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Mô hình chọn. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ba trạng thái. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Các trường `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Tải lười có hỗ trợ hủy request. |
| `onContextMenu` | `(event) => void` | — | Phát ra `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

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

`TreeItem.svelte` bọc children snippet trong `[data-slot="tree-item-row"]` và giữ `TreeGroup` làm sibling. Hãy style trên row, không style trên treeitem.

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

Xem [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
