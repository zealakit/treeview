# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

Независимое от фреймворка headless-ядро древовидного списка, используемое всеми адаптерами `@zealakit/treeview-*`: модель данных, уплощение, выбор, трёхсостояний выбор, ленивая загрузка, правила перемещения, сохранение состояния, привязки клавиш и ARIA-атрибуты.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте `@zealakit/treeview` напрямую при создании собственного рендерера или интеграции с фреймворком; для React, Vue, Svelte или Vanilla DOM используйте соответствующий адаптер `@zealakit/treeview-*`.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Экспорт | Тип | Описание |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Создаёт headless-контроллер состояния дерева. |
| `TreeOptions` | type | Параметры для элементов, выбора, отметок, ленивой загрузки и фильтрации. |
| `TreeController` | type | Императивный контроллер с подпиской на состояние, командами и геттерами пропсов. |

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
