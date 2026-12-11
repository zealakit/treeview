# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Bộ primitive tree view headless, không phụ thuộc runtime, dành cho React, Vue, Svelte và JavaScript thuần. Dùng khi cây trong design system khó tùy biến, hoặc khi cần điều hướng bàn phím, checkbox ba trạng thái, lọc, kéo thả và lazy loading mà không cần cả một UI kit.

- Một core không phụ thuộc framework: model, flatten, chọn, check, quy tắc kéo thả, lọc, virtualize.
- Bốn adapter: React, Vue, Svelte và API vanilla lập trình được.
- Một cấu trúc row: `[data-slot="tree-item-row"]` bên trong mỗi `[role="treeitem"]`, group lồng nhau là sibling.

> **Note**
>
> TreeView không thay thế cho một thư viện UI đầy đủ. Hãy dùng khi cây trong design system khó tùy biến — hoặc khi cần điều hướng bàn phím chuẩn trợ năng, check ba trạng thái và lazy loading mà không kéo theo cả UI kit.

## Packages

| Package | Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/treeview` | Core không phụ thuộc framework | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) |

Mỗi adapter đi kèm `@zealakit/treeview` và `@zealakit/ui-engine` (`^1.0.0-beta.2`), hoặc cài trực tiếp `@zealakit/treeview` + `@zealakit/ui-engine` để dùng headless.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Mỗi row có một wrapper nội dung và giữ group lồng nhau ở ngoài wrapper. Đây là cấu trúc CSS cần nhắm tới:

```html
<div role="treeitem" data-slot="tree-item" data-level="1" data-state="open" data-orientation="vertical">
  <div data-slot="tree-item-row">
    <span data-slot="tree-item-toggle"></span>
    <span data-slot="tree-item-label">Documents</span>
  </div>
  <div role="group" data-slot="tree-group" data-state="open">
    <div role="treeitem" data-slot="tree-item" data-level="2">…</div>
  </div>
</div>
```

Đặt `display: flex` trên row, không đặt trên treeitem. Ở chế độ dọc các row xếp chồng; với `orientation="horizontal"` treeitem trở thành flex ngang và group xếp bên dưới row, tạo sơ đồ phân nhánh.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding-inline-start: calc((var(--tree-level) - 1) * 1.25rem + 0.5rem);
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.5rem;
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-group"] {
  display: flex;
  flex-direction: column;
}
```

## Phase 2 capabilities

| Tính năng | Option hoặc hook | Markup |
| --- | --- | --- |
| Bố cục ngang | `orientation="horizontal"` | `aria-orientation`, `data-orientation` trên tree |
| Kéo thả bằng con trỏ | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Lọc | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` trên tree khi khai báo rõ |
| Thu gọn có hiệu ứng | `animate` | `data-state="closing"` trên group cho tới khi kết thúc thoát |
| Ảo hóa | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Mỗi example là showcase bốn chế độ chạy được (dọc, ngang, cấu trúc thư mục và interactive kéo thả):

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Tích hợp Vanilla](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [Tích hợp React](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Tích hợp Vue](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Tích hợp Svelte](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
