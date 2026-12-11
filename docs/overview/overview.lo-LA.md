# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

ພຣິມິທີບ tree view ແບບ headless ທີ່ເຂົ້າເຖິງໄດ້ງ່າຍ ແລະ ບໍ່ມີ dependency ສຳລັບ React, Vue, Svelte ແລະ vanilla JavaScript. ໃຊ້ເມື່ອ tree ໃນ design system ຂອງທ່ານປັບແຕ່ງຍາກ, ຫຼື ເມື່ອຕ້ອງການການນຳທາງດ້ວຍຄີບອດ, checkbox ສາມສະຖານະ, ການກັ່ນຕອງ, drag and drop ແລະ lazy loading ໂດຍບໍ່ຕ້ອງໃຊ້ UI kit ເຕັມຮູບແບບ.

- Core ດຽວທີ່ບໍ່ຂຶ້ນກັບ framework: model, flattening, selection, checks, ກົດລະບຽບການລາກ, ຕົວກອງ, virtualization.
- ສີ່ adapter: React, Vue, Svelte ແລະ vanilla API ແບບຂຽນໂປຣແກຣມ.
- ໂຄງສ້າງແຖວດຽວ: `[data-slot="tree-item-row"]` ຢູ່ພາຍໃນທຸກ `[role="treeitem"]`, ໂດຍມີ group ຊ້ອນກັນເປັນ sibling.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ມັນເມື່ອ tree ໃນ design system ຂອງທ່ານປັບສະໄຕລ໌ຍາກ — ຫຼື ເມື່ອຕ້ອງການການນຳທາງຄີບອດທີ່ເຂົ້າເຖິງໄດ້, tri-state checks ແລະ lazy loading ໂດຍບໍ່ຕ້ອງດຶງ UI kit ເຕັມມາໃຊ້.

## Packages

| ແພັກເກັດ | Runtime | ເອກະສານ |
| --- | --- | --- |
| `@zealakit/treeview` | Core ທີ່ບໍ່ຂຶ້ນກັບ framework | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) |

ທຸກ adapter ຈັບຄູ່ກັບ `@zealakit/treeview` ແລະ `@zealakit/ui-engine` (`^1.0.0-beta.3`), ຫຼື ທ່ານສາມາດຕິດຕັ້ງ `@zealakit/treeview` + `@zealakit/ui-engine` ໂດຍກົງເພື່ອໃຊ້ແບບ headless.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

ທຸກແຖວຈະ render wrapper ເນື້ອຫາ ແລະ ຮັກສາ group ຊ້ອນກັນໄວ້ພາຍນອກ. ນີ້ແມ່ນໂຄງສ້າງທີ່ CSS ຂອງທ່ານຕ້ອງອ້າງອີງ:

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

ໃສ່ `display: flex` ຢູ່ແຖວ, ຫ້າມໃສ່ຢູ່ treeitem. ໃນໂໝດແນວຕັ້ງແຖວຈະຊ້ອນກັນ; ໃນ `orientation="horizontal"` ຕົວ treeitem ເອງຈະກາຍເປັນ flex container ແນວນອນ ແລະ group ຈະຊ້ອນຢູ່ລຸ່ມແຖວ, ສ້າງເປັນແຜນວາດແຕກກິ່ງ.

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

| ຄຸນສົມບັດ | Option ຫຼື hook | Markup |
| --- | --- | --- |
| ການຈັດວາງແນວນອນ | `orientation="horizontal"` | `aria-orientation`, `data-orientation` ຢູ່ tree |
| ການລາກ ແລະ ວາງດ້ວຍຕົວຊີ້ | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| ການກັ່ນຕອງ | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` ຢູ່ tree ເມື່ອລະບຸຊັດເຈນ |
| ການຫຍໍ້ແບບມີອະນິເມຊັນ | `animate` | `data-state="closing"` ຢູ່ group ຈົນກວ່າການອອກຈະສິ້ນສຸດ |
| Virtualization | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

ແຕ່ລະຕົວຢ່າງແມ່ນ showcase ສີ່ກໍລະນີທີ່ແລ່ນໄດ້ (ແນວຕັ້ງ, ແນວນອນ, ໂຄງສ້າງໂຟນເດີ ແລະ ການລາກວາງແບບໂຕ້ຕອບ):

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [ການເຊື່ອມຕໍ່ Vanilla](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [ການເຊື່ອມຕໍ່ React](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [ການເຊື່ອມຕໍ່ Vue](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [ການເຊື່ອມຕໍ່ Svelte](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
