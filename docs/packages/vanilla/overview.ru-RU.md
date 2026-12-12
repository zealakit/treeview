# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

Программный headless-компонент дерева для ванильного JavaScript. `createTree` строит строки с ключами и вложенные группы, подключает обработку клавиатуры и указателя, а все визуальные решения оставляет вашему CSS.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте его, когда дерево в вашей дизайн-системе сложно стилизовать или когда нужны доступная навигация с клавиатуры, трёхсостояний выбор и ленивая загрузка без подключения крупного UI-кита.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Экспорт | Тип | Описание |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Строит дерево внутри `root`; только программный API. |
| `VanillaTreeOptions` | type | `TreeOptions` плюс `renderRow`, `renderEmpty` и `onContextMenu`. |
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

`refresh()` перерисовывает дерево после внешнего изменения; при изменении состояния контроллера дерево перерисовывается автоматически. `scrollToNode(id, { focus: true })` раскрывает ленивых предков, прокручивает и переводит фокус. `destroy()` удаляет все элементы, слушатели и атрибуты, добавленные деревом.

## Styling hooks

| Атрибут | Где | Назначение |
| --- | --- | --- |
| `data-slot="tree-item"` | строка | Контейнер строки. |
| `data-level`, `--tree-level` | строка | Глубина для отступа. |
| `data-state="open\|closed"` | родительская строка | Раскрытие. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | строка | Состояние. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | части | Интерактивные части. |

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

Строки рендерят `[data-slot="tree-item-row"]`, а вложенные группы рендерят `[role="group"][data-slot="tree-group"]` как соседний элемент. Стилизуйте строку, но не treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Направление схемы; в горизонтальном режиме Left/Right меняют глубину. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Подключает сессии перетаскивания движка; отрендерите часть `drag-handle` для ручки. |
| `filterQuery` | `string` | `""` | Скрытие или подсветка совпадающих строк. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Отображение фильтрации. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Определяется по смонтированному элементу. |
| `animate` | `boolean` | `false` | Удерживает сворачиваемую группу до завершения `waitForExit`. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Рендерит оконный плоский срез. |

## Agent Skill

См. [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
