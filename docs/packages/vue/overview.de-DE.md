# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Headless-TreeView-Teile für Vue 3.5+. `useTree` verwaltet den frameworkfreien Controller; die Teile rendern ARIA und `data-*`-Status und überlassen das Styling Ihnen.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Nutzen Sie es, wenn sich der Baum Ihres Design-Systems schwer neu stylen lässt — oder wenn Sie barrierefreie Tastaturnavigation, Tri-State-Checkboxen und Lazy Loading ohne ein komplettes UI-Kit benötigen.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Vue 3.5+ wird unterstützt (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flache oder verschachtelte Daten. |
| `getId` | `(item) => TreeKey` | **required** | Stabile ID. |
| `getChildren` | `(item) => T[] \| null` | — | Verschachtelte Daten; `null` markiert einen Lazy-Zweig. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Auswahlmodell. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-State-Checkboxen. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Kontrollierte Felder oder `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy Loading mit Abbruchunterstützung. |
| `onMove` / `onRename` | callbacks | — | Optimistische Verschiebung und Inline-Umbenennung. |
| `onContextMenu` | `(event) => void` | — | Sendet `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Es werden keine `.vue`-SFCs ausgeliefert.

## Styling hooks

| Attribut | Wo | Zweck |
| --- | --- | --- |
| `data-slot` | jeder Teil | Stabiler Selektor. |
| `--tree-level` | Zeile | Einrückungstiefe. |
| `data-state="open\|closed"` | Elternzeile | Auf-/Zuklappen. |
| `data-selected`, `data-checked`, `data-focused` | Zeile | Zustand. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` umschließt die Slot-Ausgabe mit `[data-slot="tree-item-row"]` und behält `TreeGroup` als Geschwisterelement. Stylen Sie die Zeile, niemals das treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Diagrammrichtung. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Fügt Drag-Sessions hinzu; mit `TreeItemDragHandle` kombinieren. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Filtereingabe. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Filterdarstellung. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | RTL-Unterstützung. |
| `animate` | `boolean` | `false` | Animierter Einklappzustand. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Gefensterte Zeilen. |

## Agent Skill

Siehe [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
