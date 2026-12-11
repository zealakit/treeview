# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

ສ່ວນປະກອບ tree view ແບບ headless ສຳລັບ React. `useTree` ເປັນເຈົ້າຂອງ controller ທີ່ບໍ່ຂຶ້ນກັບ framework; ແຕ່ລະ part ຈະ render ARIA ແລະ ສະຖານະ `data-*` ໂດຍປ່ອຍການອອກແບບໃຫ້ທ່ານ.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ມັນເມື່ອ tree ໃນ design system ຂອງທ່ານປັບສະໄຕລ໌ຍາກ — ຫຼື ເມື່ອຕ້ອງການການນຳທາງຄີບອດທີ່ເຂົ້າເຖິງໄດ້, tri-state checks ແລະ lazy loading ໂດຍບໍ່ຕ້ອງດຶງ UI kit ເຕັມມາໃຊ້.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

ຮອງຮັບ React 18 ແລະ 19 (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | ຂໍ້ມູນແບບແປ ຫຼື ຊ້ອນກັນ. |
| `getId` | `(item) => TreeKey` | **required** | Id ທີ່ຄົງທີ່. |
| `getChildren` | `(item) => T[] \| null` | — | ຂໍ້ມູນຊ້ອນກັນ; `null` ໝາຍເຖິງສາຂາ lazy. |
| `getParentId` | `(item) => TreeKey \| null` | — | ຂໍ້ມູນແປແທນ `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | ຮູບແບບການເລືອກ. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ສາມສະຖານະ; ບັງຄັບ `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | ການຂະຫຍາຍແບບ uncontrolled. |
| `expanded` | `TreeKey[]` | — | ການຂະຫຍາຍແບບ controlled. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | ການໂຫຼດແບບ lazy ພ້ອມ `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | ສົ່ງຄືນ `false` ເພື່ອຍົກເລີກການຍ້າຍແບບ optimistic. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | ເປີດໃຊ້ການປ່ຽນຊື່ດ້ວຍ F2/inline. |
| `renderRow` | `(row) => ReactNode` | **required** | ເນື້ອຫາແຖວສຳລັບການ render ຊ້ອນກັນ. |
| `onController` | `(controller) => void` | — | ຮັບ controller ສຳລັບການເອີ້ນແບບ imperative. |
| `...` | tree options | — | ຕົວເລືອກ selection, focus, checks, messages ແລະ region ຈະຖືກສົ່ງຕໍ່ໄປ core. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. ທຸກ part ຮອງຮັບ `asChild`, ເອີ້ນ handler ຂອງຜູ້ໃຊ້ກ່ອນ ແລະ ຮັກສາ hook `data-slot`.

## Styling hooks

| Attribute | ບ່ອນຢູ່ | ຈຸດປະສົງ |
| --- | --- | --- |
| `data-slot` | ທຸກ part | Selector ທີ່ຄົງທີ່. |
| `--tree-level` | row | ຄວາມເລິກການຫຍໍ້ໜ້າ. |
| `data-state="open\|closed"` | parent row | ການຂະຫຍາຍ. |
| `data-selected`, `data-checked`, `data-focused` | row | ສະຖານະ. |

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

`TreeItem` render `[data-slot="tree-item-row"]` ອ້ອມ children ຂອງມັນ ແລະ ຮັກສາ `<TreeGroup>` ເປັນ sibling. ໃສ່ສະໄຕລ໌ທີ່ແຖວ, ຫ້າມໃສ່ທີ່ treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | ທິດທາງແຜນວາດ. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | ເພີ່ມ drag session; ໃຊ້ຄູ່ກັບ `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | ຂໍ້ມູນກັ່ນຕອງ. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | ຮູບແບບການສະແດງຕົວກອງ. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | ຮອງຮັບ RTL. |
| `animate` | `boolean` | `false` | ສະຖານະການຫຍໍ້ແບບມີອະນິເມຊັນ. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | ແຖວແບບ windowed. |

`TreeItemDragHandle` render ມືຈັບການລາກທີ່ເຂົ້າເຖິງໄດ້.

## Agent Skill

ເບິ່ງ [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
