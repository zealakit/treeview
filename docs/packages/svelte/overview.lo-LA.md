# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

ສ່ວນປະກອບ tree view ແບບ headless ສຳລັບ Svelte 5. `createTree` ຫຸ້ມ controller ທີ່ບໍ່ຂຶ້ນກັບ framework ດ້ວຍ runes; ແຕ່ລະ part ຈະ render ARIA ແລະ ສະຖານະ `data-*` ໂດຍປ່ອຍການອອກແບບໃຫ້ທ່ານ.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ມັນເມື່ອ tree ໃນ design system ຂອງທ່ານປັບສະໄຕລ໌ຍາກ — ຫຼື ເມື່ອຕ້ອງການການນຳທາງຄີບອດທີ່ເຂົ້າເຖິງໄດ້, tri-state checks ແລະ lazy loading ໂດຍບໍ່ຕ້ອງດຶງ UI kit ເຕັມມາໃຊ້.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

ຮອງຮັບ Svelte 5.20+ (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | ຂໍ້ມູນແບບແປ ຫຼື ຊ້ອນກັນ. |
| `getId` | `(item) => TreeKey` | **required** | Id ທີ່ຄົງທີ່. |
| `getChildren` | `(item) => T[] \| null` | — | ຂໍ້ມູນຊ້ອນກັນ; `null` ໝາຍເຖິງສາຂາ lazy. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | ຮູບແບບການເລືອກ. |
| `checkable` | `boolean \| CheckableOptions` | — | Checkbox ສາມສະຖານະ. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | ຟິວ `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | ການໂຫຼດແບບ lazy ທີ່ຮອງຮັບການຍົກເລີກ. |
| `onContextMenu` | `(event) => void` | — | ສົ່ງອອກ `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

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

`TreeItem.svelte` ຫຸ້ມ children snippet ໃນ `[data-slot="tree-item-row"]` ແລະ ຮັກສາ `TreeGroup` ເປັນ sibling. ໃສ່ສະໄຕລ໌ທີ່ແຖວ, ຫ້າມໃສ່ທີ່ treeitem.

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

ເບິ່ງ [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
