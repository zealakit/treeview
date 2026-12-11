# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

TreeView ແບບ headless ທີ່ຂຽນໂປຣແກຣມໄດ້ສຳລັບ vanilla JavaScript. `createTree` ສ້າງແຖວທີ່ມີ key ແລະ group ຊ້ອນກັນ, ເຊື່ອມຕໍ່ຊັ້ນຄີບອດ ແລະ ຕົວຊີ້, ແລະ ປ່ອຍໃຫ້ທຸກການຕັດສິນໃຈດ້ານຮູບລັກສະນະເປັນຂອງ CSS ຂອງທ່ານ.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ມັນເມື່ອ tree ໃນ design system ຂອງທ່ານປັບສະໄຕລ໌ຍາກ — ຫຼື ເມື່ອຕ້ອງການການນຳທາງຄີບອດທີ່ເຂົ້າເຖິງໄດ້, tri-state checks ແລະ lazy loading ໂດຍບໍ່ຕ້ອງດຶງ UI kit ເຕັມມາໃຊ້.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Export | ປະເພດ | ຄຳອະທິບາຍ |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | ສ້າງຕົ້ນໄມ້ພາຍໃນ `root`; ແບບ programmatic ເທົ່ານັ້ນ. |
| `VanillaTreeOptions` | type | `TreeOptions` ບວກ `renderRow`, `renderEmpty` ແລະ `onContextMenu`. |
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

`refresh()` ຈະ render ໃໝ່ຫຼັງຈາກມີການປ່ຽນແປງພາຍນອກ; ຕົ້ນໄມ້ຈະ render ໃໝ່ໂດຍອັດຕະໂນມັດເມື່ອສະຖານະ controller ປ່ຽນ. `scrollToNode(id, { focus: true })` ເປີດເຜີຍ ancestor ແບບ lazy, ເລື່ອນ ແລະ ໂຟກັສ. `destroy()` ລຶບທຸກ element, listener ແລະ attribute ທີ່ຕົ້ນໄມ້ໄດ້ເພີ່ມເຂົ້າ.

## Styling hooks

| Attribute | ບ່ອນຢູ່ | ຈຸດປະສົງ |
| --- | --- | --- |
| `data-slot="tree-item"` | row | ຕົວບັນຈຸແຖວ. |
| `data-level`, `--tree-level` | row | ຄວາມເລິກສຳລັບການຫຍໍ້ໜ້າ. |
| `data-state="open\|closed"` | parent row | ການຂະຫຍາຍ. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | ສະຖານະ. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | ສ່ວນທີ່ໂຕ້ຕອບໄດ້. |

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

ແຖວຈະ render `[data-slot="tree-item-row"]` ແລະ group ຊ້ອນກັນຈະ render `[role="group"][data-slot="tree-group"]` ເປັນ sibling. ໃສ່ສະໄຕລ໌ທີ່ແຖວ, ຫ້າມໃສ່ທີ່ treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Option | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | ທິດທາງແຜນວາດ; horizontal ໃຊ້ Left/Right ສຳລັບຄວາມເລິກ. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | ເຊື່ອມຕໍ່ drag session ຂອງ engine; render part `drag-handle` ເພື່ອໃຊ້ເປັນມືຈັບ. |
| `filterQuery` | `string` | `""` | ເຊື່ອງ ຫຼື ເນັ້ນແຖວທີ່ກົງກັນ. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | ຮູບແບບການສະແດງຕົວກອງ. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | ແກ້ໄຂຕາມ element ທີ່ mount. |
| `animate` | `boolean` | `false` | ຮັກສາ group ທີ່ກຳລັງຫຍໍ້ໄວ້ຈົນກວ່າ `waitForExit` ຈະສຳເລັດ. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Render ຊິ້ນສ່ວນແບບແປຕາມໜ້າຕ່າງ. |

## Agent Skill

ເບິ່ງ [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
