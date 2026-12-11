# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

ແກນ tree view ແບບ headless ທີ່ບໍ່ຂຶ້ນກັບ framework ເຊິ່ງໃຊ້ຮ່ວມກັນໂດຍທຸກ adapter `@zealakit/treeview-*`: ໂມເດວຂໍ້ມູນ, flattening, selection, tri-state checks, lazy loading, ກົດລະບຽບການຍ້າຍ, persistence, ການຈັບຄູ່ຄີບອດ ແລະ ARIA props.

> **Note**
>
> TreeView ບໍ່ແມ່ນສິ່ງທົດແທນ UI library ເຕັມຮູບແບບ. ໃຊ້ `@zealakit/treeview` ໂດຍກົງເມື່ອສ້າງ renderer ຫຼື ການເຊື່ອມຕໍ່ framework ຂອງທ່ານເອງ; ສຳລັບ React, Vue, Svelte ຫຼື Vanilla DOM ໃຫ້ໃຊ້ຄູ່ກັບ adapter `@zealakit/treeview-*` ທີ່ສອດຄ້ອງກັນ.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Export | ປະເພດ | ຄຳອະທິບາຍ |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | ສ້າງ controller ສະຖານະຕົ້ນໄມ້ແບບ headless. |
| `TreeOptions` | type | ຕົວເລືອກຕັ້ງຄ່າສຳລັບ items, selection, checks, lazy loading ແລະ filtering. |
| `TreeController` | type | Controller ແບບ imperative ທີ່ມີ state subscription, commands ແລະ prop getters. |

## Usage

```ts
import { createTreeController } from "@zealakit/treeview";

const controller = createTreeController({
  items: [
    { id: "docs", name: "Documents", children: [{ id: "readme", name: "README.md" }] },
  ],
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["docs"],
});

const snapshot = controller.getSnapshot();
console.log(snapshot.rows.map((row) => row.id));
```
