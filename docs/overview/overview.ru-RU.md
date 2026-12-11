# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Доступные headless-примитивы древовидного списка без зависимостей для React, Vue, Svelte и ванильного JavaScript. Используйте, когда дерево в вашей дизайн-системе сложно перестилизовать или когда нужна навигация с клавиатуры, трёхсостояний выбор, фильтрация, перетаскивание и ленивая загрузка без полноценного UI-кита.

- Единое ядро без привязки к фреймворку: модель, уплощение, выбор, отметки, правила перетаскивания, фильтры, виртуализация.
- Четыре адаптера: React, Vue, Svelte и программный vanilla API.
- Единая структура строки: `[data-slot="tree-item-row"]` внутри каждого `[role="treeitem"]`, а вложенная группа — его соседний элемент.

> **Note**
>
> TreeView не заменяет полноценную UI-библиотеку. Используйте его, когда дерево в вашей дизайн-системе сложно стилизовать или когда нужны доступная навигация с клавиатуры, трёхсостояний выбор и ленивая загрузка без подключения крупного UI-кита.

## Packages

| Пакет | Среда выполнения | Документация |
| --- | --- | --- |
| `@zealakit/treeview` | Ядро без фреймворка | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) |

Каждый адаптер работает в паре с `@zealakit/treeview` и `@zealakit/ui-engine` (`^1.0.0-beta.2`), либо вы можете установить `@zealakit/treeview` + `@zealakit/ui-engine` напрямую для headless-использования.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Каждая строка рендерит обёртку содержимого и держит вложенную группу снаружи. Ваш CSS должен опираться на следующую структуру:

```html
<div role="treeitem" data-slot="tree-item" data-level="1" data-state="open" data-orientation="vertical">
  <div data-slot="tree-item-row">
    <span data-slot="tree-item-toggle"></span>
    <span data-slot="tree-item-label">Documents</span>
  </div>
  <div role="group" data-slot="tree-group" data-state="open">
    <div role="treeitem" data-slot="tree-item" data-level="2">…</div>
  </div>
</div>
```

Задавайте `display: flex` для строки, но не для treeitem. В вертикальном режиме строки идут друг за другом; при `orientation="horizontal"` сам treeitem становится горизонтальным flex-контейнером, а группа располагается под строкой, образуя ветвящуюся схему.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding-inline-start: calc((var(--tree-level) - 1) * 1.25rem + 0.5rem);
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.5rem;
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-group"] {
  display: flex;
  flex-direction: column;
}
```

## Phase 2 capabilities

| Возможность | Опция или хук | Разметка |
| --- | --- | --- |
| Горизонтальная раскладка | `orientation="horizontal"` | `aria-orientation`, `data-orientation` на дереве |
| Перетаскивание указателем | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Фильтрация | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` на дереве при явном указании |
| Анимация сворачивания | `animate` | `data-state="closing"` у группы до завершения выхода |
| Виртуализация | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Каждый пример — это запускаемая демонстрация четырёх сценариев (вертикальный, горизонтальный, структура папок и интерактивное перетаскивание):

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Интеграция Vanilla](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [Интеграция React](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Интеграция Vue](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Интеграция Svelte](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
