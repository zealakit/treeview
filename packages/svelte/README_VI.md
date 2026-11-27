# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/packages/svelte/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/svelte/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/svelte/README_CN.md)

Các thành phần tree view headless cho Svelte 5. `createTree` bọc controller không phụ thuộc framework trong runes; các part render ARIA và trạng thái `data-*` để bạn tự do thiết kế giao diện.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
npm i @zealakit/treeview-svelte @zealakit/ui-engine@1.0.0-beta.1
```

Hỗ trợ Svelte 5.20+. Peer của engine là phiên bản chính xác (`1.0.0-beta.1`).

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
| `getChildren` | `(item) => T[] \| null` | — | Dữ liệu con; `null` đánh dấu nhánh lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Mô hình chọn. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ba trạng thái. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Trường `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Tải lazy kèm hỗ trợ abort. |
| `onContextMenu` | `(event) => void` | — | Phát `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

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

`TreeItem.svelte` bọc children snippet trong `[data-slot="tree-item-row"]` và giữ `TreeGroup` ở cấp sibling. Style trên row, không style trên treeitem.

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

Xem [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
