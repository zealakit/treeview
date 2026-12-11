# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Headless-компоненты древовидного списка для Vue 3.5+. `useTree` управляет контроллером без привязки к фреймворку; части рендерят ARIA и состояния `data-*`, оставляя стилизацию вам.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте его, когда дерево в вашей дизайн-системе сложно стилизовать или когда нужны доступная навигация с клавиатуры, трёхсостояний выбор и ленивая загрузка без подключения крупного UI-кита.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Поддерживается Vue 3.5+ (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Проп | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Плоские или вложенные данные. |
| `getId` | `(item) => TreeKey` | **required** | Стабильный идентификатор. |
| `getChildren` | `(item) => T[] \| null` | — | Вложенные данные; `null` помечает ленивую ветвь. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Модель выбора. |
| `checkable` | `boolean \| CheckableOptions` | — | Трёхсостояний чекбокс. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Контролируемые поля или `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Ленивая загрузка с поддержкой отмены. |
| `onMove` / `onRename` | callbacks | — | Оптимистичное перемещение и встроенное переименование. |
| `onContextMenu` | `(event) => void` | — | Передаёт `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Однофайловые компоненты `.vue` не поставляются.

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

`TreeItem` оборачивает вывод слота в `[data-slot="tree-item-row"]` и держит `TreeGroup` как соседний элемент. Стилизуйте строку, но не treeitem.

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

См. [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
