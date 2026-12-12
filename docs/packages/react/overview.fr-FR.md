# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Composants d'arborescence headless pour React. `useTree` gère le contrôleur indépendant du framework ; les parties rendent les attributs ARIA et l'état `data-*` et vous laissent le style.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez-le lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin d'une navigation clavier accessible, de cases à trois états et d'un chargement paresseux sans importer un kit UI complet.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

React 18 et 19 sont pris en charge (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | Type | Défaut | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Données plates ou imbriquées. |
| `getId` | `(item) => TreeKey` | **required** | Identifiant stable. |
| `getChildren` | `(item) => T[] \| null` | — | Données imbriquées ; `null` marque une branche paresseuse. |
| `getParentId` | `(item) => TreeKey \| null` | — | Données plates au lieu de `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modèle de sélection. |
| `checkable` | `boolean \| CheckableOptions` | — | Cases à trois états ; force `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Ouverture non contrôlée. |
| `expanded` | `TreeKey[]` | — | Ouverture contrôlée. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Chargement paresseux avec `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | Retournez `false` pour annuler un déplacement optimiste. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Active le renommage F2/en ligne. |
| `renderRow` | `(row) => ReactNode` | **required** | Contenu de ligne pour les réécritures imbriquées. |
| `onController` | `(controller) => void` | — | Reçoit le contrôleur pour des appels impératifs. |
| `...` | tree options | — | Les options de sélection, focus, cases, messages et région sont transmises au cœur. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Chaque partie prend en charge `asChild`, exécute d'abord les gestionnaires utilisateur et conserve les hooks `data-slot`.

## Styling hooks

| Attribut | Emplacement | Rôle |
| --- | --- | --- |
| `data-slot` | chaque partie | Sélecteur stable. |
| `--tree-level` | ligne | Profondeur d'indentation. |
| `data-state="open\|closed"` | ligne parente | Ouverture/fermeture. |
| `data-selected`, `data-checked`, `data-focused` | ligne | État. |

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

`TreeItem` rend `[data-slot="tree-item-row"]` autour de ses enfants et garde `<TreeGroup>` comme frère. Stylez la ligne, jamais le treeitem.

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

`TreeItemDragHandle` rend la poignée de glissement accessible.

## Agent Skill

Voir [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
