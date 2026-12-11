# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Headless-компоненты древовидного списка для Svelte 5. `createTree` оборачивает независимый от фреймворка контроллер в руны; части рендерят ARIA и состояния `data-*`, оставляя стилизацию вам.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте его, когда дерево в вашей дизайн-системе сложно стилизовать или когда нужны доступная навигация с клавиатуры, трёхсостояний выбор и ленивая загрузка без подключения крупного UI-кита.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Поддерживается Svelte 5.20+ (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Проп | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Плоские или вложенные данные. |
| `getId` | `(item) => TreeKey` | **required** | Стабильный идентификатор. |
| `getChildren` | `(item) => T[] \| null` | — | Вложенные данные; `null` помечает ленивую ветвь. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Модель выбора. |
| `checkable` | `boolean \| CheckableOptions` | — | Трёхсостояний чекбокс. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Поля `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Ленивая загрузка с поддержкой отмены. |
| `onContextMenu` | `(event) => void` | — | Передаёт `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

## Styling hooks

| Атрибут | Где | Назначение |
| --- | --- | --- |
| `data-slot` | каждая часть | Стабильный селектор. |
| `--tree-level` | строка | Глубина для отступа. |
| `data-state="open\|closed"` | родительская строка | Раскрытие. |
| `data-selected`, `data-checked`, `data-focused` | строка | Состояние. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem.svelte` оборачивает сниппет потомков в `[data-slot="tree-item-row"]` и держит `TreeGroup` как соседний элемент. Стилизуйте строку, но не treeitem.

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

## Agent Skill

См. [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
