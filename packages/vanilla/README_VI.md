# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README_VI.md) | [中文](https://github.com/zealakit/treeview/blob/main/packages/vanilla/README_CN.md)

Tree view headless lập trình được cho JavaScript thuần. `createTree` tạo các hàng theo key và group lồng nhau, gắn bàn phím và con trỏ, và nhường toàn bộ phần giao diện cho CSS của bạn.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
npm i @zealakit/treeview-vanilla @zealakit/ui-engine@1.0.0-beta.1
```

Peer của engine cần khớp chính xác vì core tích hợp dùng `@zealakit/ui-engine/internal` cho vùng F6 tùy chọn.

## Public API

| Export | Kiểu | Mô tả |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Tạo cây bên trong `root`. |
| `VanillaTreeOptions` | type | `TreeOptions` kèm `renderRow`, `renderEmpty` và `onContextMenu`. |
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

`refresh()` render lại sau khi dữ liệu thay đổi; `scrollToNode(id, { focus: true })` mở các nhánh cha lazy, cuộn và focus; `destroy()` gỡ bỏ toàn bộ DOM, listener và thuộc tính đã thêm.

## Styling hooks

| Thuộc tính | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot="tree-item"` | row | Container của hàng. |
| `data-level`, `--tree-level` | row | Độ sâu thụt lề. |
| `data-state="open\|closed"` | hàng cha | Trạng thái mở/đóng. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | Trạng thái. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | Thành phần tương tác. |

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

Mỗi hàng render `[data-slot="tree-item-row"]` và group lồng nhau render `[role="group"][data-slot="tree-group"]` ở cấp sibling. Style trên row, không style trên treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Tùy chọn | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Hướng sơ đồ; ngang dùng Left/Right theo độ sâu. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Bật kéo thả qua engine; dùng kèm `drag-handle`. |
| `filterQuery` | `string` | `""` | Ẩn hoặc tô sáng hàng khớp. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Chế độ hiển thị lọc. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Tự nhận theo phần tử gắn. |
| `animate` | `boolean` | `false` | Giữ group đóng đến khi `waitForExit` xong. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Render cửa sổ ảo hóa. |

## Agent Skill

Xem [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
