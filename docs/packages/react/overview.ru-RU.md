# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Headless-компоненты древовидного списка для React. `useTree` управляет контроллером без привязки к фреймворку; части рендерят ARIA и состояния `data-*`, оставляя стилизацию вам.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте его, когда дерево в вашей дизайн-системе сложно стилизовать или когда нужны доступная навигация с клавиатуры, трёхсостояний выбор и ленивая загрузка без подключения крупного UI-кита.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

Поддерживаются React 18 и 19 (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Проп | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Плоские или вложенные данные. |
| `getId` | `(item) => TreeKey` | **required** | Стабильный идентификатор. |
| `getChildren` | `(item) => T[] \| null` | — | Вложенные данные; `null` помечает ленивую ветвь. |
| `getParentId` | `(item) => TreeKey \| null` | — | Плоские данные вместо `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Модель выбора. |
| `checkable` | `boolean \| CheckableOptions` | — | Трёхсостояний чекбокс; принудительно задаёт `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Неконтролируемое раскрытие. |
| `expanded` | `TreeKey[]` | — | Контролируемое раскрытие. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Ленивая загрузка с `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | Верните `false`, чтобы откатить оптимистичное перемещение. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Включает переименование по F2/inline. |
| `renderRow` | `(row) => ReactNode` | **required** | Содержимое строки для вложенного рендера. |
| `onController` | `(controller) => void` | — | Получить контроллер для императивных вызовов. |
| `...` | tree options | — | Опции выбора, фокуса, отметок, сообщений и области пробрасываются в ядро. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Каждая часть поддерживает `asChild`, сначала вызывает пользовательские обработчики и сохраняет хуки `data-slot`.

## Styling hooks

| Атрибут | Где | Назначение |
| --- | --- | --- |
| `data-slot` | каждая часть | Стабильный селектор. |
| `--tree-level` | строка | Глубина для отступа. |
| `data-state="open\|closed"` | родительская строка | Раскрытие. |
| `data-selected`, `data-checked`, `data-focused` | строка | Состояние. |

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

`TreeItem` оборачивает своих потомков в `[data-slot="tree-item-row"]` и держит `<TreeGroup>` как соседний элемент. Стилизуйте строку, но не treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Проп | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Направление схемы. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Добавляет сессии перетаскивания; используйте с `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Вход фильтрации. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Отображение фильтрации. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Поддержка RTL. |
| `animate` | `boolean` | `false` | Анимированное состояние сворачивания. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Оконный рендер строк. |

`TreeItemDragHandle` рендерит доступную ручку перетаскивания.

## Agent Skill

См. [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
