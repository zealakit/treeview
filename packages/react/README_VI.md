# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/packages/react/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/react/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/react/README_CN.md)

Các thành phần tree view headless cho React. `useTree` quản lý controller không phụ thuộc framework; các part render ARIA và trạng thái `data-*` để bạn tự do thiết kế giao diện.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
npm i @zealakit/treeview-react @zealakit/ui-engine@1.0.0-beta.1
```

Hỗ trợ React 18 và 19. Peer của engine là phiên bản chính xác (`1.0.0-beta.1`).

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Dữ liệu phẳng hoặc lồng nhau. |
| `getId` | `(item) => TreeKey` | **required** | Id ổn định. |
| `getChildren` | `(item) => T[] \| null` | — | Dữ liệu con; `null` đánh dấu nhánh lazy. |
| `getParentId` | `(item) => TreeKey \| null` | — | Dữ liệu phẳng thay cho `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Mô hình chọn. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ba trạng thái; ép `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Trạng thái mở uncontrolled. |
| `expanded` | `TreeKey[]` | — | Trạng thái mở controlled. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Tải lazy kèm `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | Trả `false` để hoàn tác di chuyển lạc quan. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Bật F2/đổi tên trực tiếp. |
| `renderRow` | `(row) => ReactNode` | **required** | Nội dung hàng cho phần tử lồng nhau. |
| `onController` | `(controller) => void` | — | Nhận controller để gọi trực tiếp. |
| `...` | tree options | — | Chuyển tiếp tùy chọn chọn, focus, check, messages và region tới core. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Mọi part đều hỗ trợ `asChild`, gọi handler người dùng trước và giữ `data-slot`.

## Styling hooks

| Thuộc tính | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot` | every part | Selector ổn định. |
| `--tree-level` | row | Độ sâu thụt lề. |
| `data-state="open\|closed"` | parent row | Trạng thái mở/đóng. |
| `data-selected`, `data-checked`, `data-focused` | row | Trạng thái. |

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

`TreeItem` render `[data-slot="tree-item-row"]` bọc children và giữ `<TreeGroup>` ở cấp sibling. Style trên row, không style trên treeitem.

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

`TreeItemDragHandle` render tay cầm kéo hỗ trợ khả năng truy cập.

## Agent Skill

Xem [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
