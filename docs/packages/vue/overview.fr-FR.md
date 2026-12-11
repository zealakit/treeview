# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Composants d'arborescence headless pour Vue 3.5+. `useTree` gère le contrôleur indépendant du framework ; les parties rendent les attributs ARIA et l'état `data-*` et vous laissent le style.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez-le lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin d'une navigation clavier accessible, de cases à trois états et d'un chargement paresseux sans importer un kit UI complet.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Vue 3.5+ est pris en charge (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Données plates ou imbriquées. |
| `getId` | `(item) => TreeKey` | **required** | Identifiant stable. |
| `getChildren` | `(item) => T[] \| null` | — | Données imbriquées ; `null` marque une branche paresseuse. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modèle de sélection. |
| `checkable` | `boolean \| CheckableOptions` | — | Cases à trois états. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Champs contrôlés ou `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Chargement paresseux avec annulation. |
| `onMove` / `onRename` | callbacks | — | Déplacement optimiste et renommage en ligne. |
| `onContextMenu` | `(event) => void` | — | Émet `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Aucun SFC `.vue` n'est distribué.

## Styling hooks

| Attribut | Emplacement | Rôle |
| --- | --- | --- |
| `data-slot` | chaque partie | Sélecteur stable. |
| `--tree-level` | ligne | Profondeur d'indentation. |
| `data-state="open\|closed"` | ligne parente | Ouverture/fermeture. |
| `data-selected`, `data-checked`, `data-focused` | ligne | État. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` enveloppe la sortie de son slot dans `[data-slot="tree-item-row"]` et garde `TreeGroup` comme frère. Stylez la ligne, jamais le treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Direction du diagramme. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Ajoute des sessions de glissement ; associer à `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Entrée de filtrage. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Présentation du filtre. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Prise en charge RTL. |
| `animate` | `boolean` | `false` | État de repli animé. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Lignes fenêtrées. |

## Agent Skill

Voir [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
