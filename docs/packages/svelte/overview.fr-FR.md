# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Composants d'arborescence headless pour Svelte 5. `createTree` enveloppe le contrôleur indépendant du framework dans des runes ; les parties rendent les attributs ARIA et l'état `data-*` et vous laissent le style.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez-le lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin d'une navigation clavier accessible, de cases à trois états et d'un chargement paresseux sans importer un kit UI complet.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Svelte 5.20+ est pris en charge (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Données plates ou imbriquées. |
| `getId` | `(item) => TreeKey` | **required** | Identifiant stable. |
| `getChildren` | `(item) => T[] \| null` | — | Données imbriquées ; `null` marque une branche paresseuse. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modèle de sélection. |
| `checkable` | `boolean \| CheckableOptions` | — | Cases à trois états. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Champs `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Chargement paresseux avec annulation. |
| `onContextMenu` | `(event) => void` | — | Émet `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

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

`TreeItem.svelte` enveloppe son snippet children dans `[data-slot="tree-item-row"]` et garde `TreeGroup` comme frère. Stylez la ligne, jamais le treeitem.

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

Voir [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
