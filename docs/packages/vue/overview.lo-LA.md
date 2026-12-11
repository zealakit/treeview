# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

ສ່ວນປະກອບ tree view ແບບ headless ສຳລັບ Vue 3.5+. `useTree` ເປັນເຈົ້າຂອງ controller ທີ່ບໍ່ຂຶ້ນກັບ framework; ແຕ່ລະ part ຈະ render ARIA ແລະ ສະຖານະ `data-*` ໂດຍປ່ອຍການອອກແບບໃຫ້ທ່ານ.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ມັນເມື່ອ tree ໃນ design system ຂອງທ່ານປັບສະໄຕລ໌ຍາກ — ຫຼື ເມື່ອຕ້ອງການການນຳທາງຄີບອດທີ່ເຂົ້າເຖິງໄດ້, tri-state checks ແລະ lazy loading ໂດຍບໍ່ຕ້ອງດຶງ UI kit ເຕັມມາໃຊ້.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

ຮອງຮັບ Vue 3.5+ (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | ຂໍ້ມູນແບບແປ ຫຼື ຊ້ອນກັນ. |
| `getId` | `(item) => TreeKey` | **required** | Id ທີ່ຄົງທີ່. |
| `getChildren` | `(item) => T[] \| null` | — | ຂໍ້ມູນຊ້ອນກັນ; `null` ໝາຍເຖິງສາຂາ lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | ຮູບແບບການເລືອກ. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ສາມສະຖານະ. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | ຟິວແບບ controlled ຫຼື `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | ການໂຫຼດແບບ lazy ທີ່ຮອງຮັບການຍົກເລີກ. |
| `onMove` / `onRename` | callbacks | — | ການຍ້າຍແບບ optimistic ແລະ ການປ່ຽນຊື່ inline. |
| `onContextMenu` | `(event) => void` | — | ສົ່ງອອກ `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. ບໍ່ມີການສົ່ງອອກ `.vue` SFC.

## Styling hooks

| Attribute | ບ່ອນຢູ່ | ຈຸດປະສົງ |
| --- | --- | --- |
| `data-slot` | ທຸກ part | Selector ທີ່ຄົງທີ່. |
| `--tree-level` | row | ຄວາມເລິກການຫຍໍ້ໜ້າ. |
| `data-state="open\|closed"` | parent row | ການຂະຫຍາຍ. |
| `data-selected`, `data-checked`, `data-focused` | row | ສະຖານະ. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` ຫຸ້ມຜົນລັບຂອງ slot ໃນ `[data-slot="tree-item-row"]` ແລະ ຮັກສາ `TreeGroup` ເປັນ sibling. ໃສ່ສະໄຕລ໌ທີ່ແຖວ, ຫ້າມໃສ່ທີ່ treeitem.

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

## Agent Skill

ເບິ່ງ [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
