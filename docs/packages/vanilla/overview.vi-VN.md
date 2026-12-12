# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

TreeView headless lập trình được cho JavaScript thuần. `createTree` tạo các row có key và group lồng nhau, gắn lớp bàn phím và con trỏ, và để mọi quyết định giao diện cho CSS của bạn.

> **Note**
>
> TreeView không thay thế cho một thư viện UI đầy đủ. Hãy dùng khi cây trong design system khó tùy biến — hoặc khi cần điều hướng bàn phím chuẩn trợ năng, check ba trạng thái và lazy loading mà không kéo theo cả UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Export | Kiểu | Mô tả |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Dựng cây bên trong `root`; chỉ lập trình. |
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

`refresh()` render lại sau thay đổi bên ngoài; cây đã tự render lại khi trạng thái controller thay đổi. `scrollToNode(id, { focus: true })` mở các nút cha lazy, cuộn tới và focus. `destroy()` gỡ bỏ mọi phần tử, listener và thuộc tính mà cây đã thêm.

## Styling hooks

| Thuộc tính | Vị trí | Mục đích |
| --- | --- | --- |
| `data-slot="tree-item"` | row | Vùng chứa row. |
| `data-level`, `--tree-level` | row | Độ sâu để thụt lề. |
| `data-state="open\|closed"` | parent row | Trạng thái mở/đóng. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | Trạng thái. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | Các phần tử tương tác. |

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

Các row render `[data-slot="tree-item-row"]` và group lồng nhau render `[role="group"][data-slot="tree-group"]` làm sibling. Hãy style trên row, không style trên treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Option | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Hướng sơ đồ; horizontal dùng Left/Right cho độ sâu. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Gắn drag session của engine; render part `drag-handle` làm tay nắm. |
| `filterQuery` | `string` | `""` | Ẩn hoặc làm nổi bật các row khớp. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Cách hiển thị lọc. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Phân giải theo phần tử được mount. |
| `animate` | `boolean` | `false` | Giữ group đang thu gọn cho đến khi `waitForExit` hoàn tất. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Render lát cắt phẳng theo cửa sổ. |

## Agent Skill

Xem [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
