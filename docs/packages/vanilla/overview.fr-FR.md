# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

Arborescence headless programmatique pour JavaScript vanilla. `createTree` construit les lignes avec clés et les groupes imbriqués, relie la couche clavier et pointeur, et laisse chaque décision visuelle à votre CSS.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez-le lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin d'une navigation clavier accessible, de cases à trois états et d'un chargement paresseux sans importer un kit UI complet.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Export | Type | Description |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Construit l'arborescence dans `root` ; uniquement programmatique. |
| `VanillaTreeOptions` | type | `TreeOptions` plus `renderRow`, `renderEmpty` et `onContextMenu`. |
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

`refresh()` relance le rendu après un changement externe ; l'arborescence se met déjà à jour lorsque l'état du contrôleur change. `scrollToNode(id, { focus: true })` révèle les ancêtres paresseux, fait défiler et donne le focus. `destroy()` supprime chaque élément, écouteur et attribut ajouté par l'arborescence.

## Styling hooks

| Attribut | Emplacement | Rôle |
| --- | --- | --- |
| `data-slot="tree-item"` | ligne | Conteneur de ligne. |
| `data-level`, `--tree-level` | ligne | Profondeur pour l'indentation. |
| `data-state="open\|closed"` | ligne parente | Ouverture/fermeture. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | ligne | État. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parties | Parties interactives. |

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

Les lignes rendent `[data-slot="tree-item-row"]` et les groupes imbriqués rendent `[role="group"][data-slot="tree-group"]` comme frère. Stylez la ligne, jamais le treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Direction du diagramme ; l'horizontale utilise Left/Right pour la profondeur. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Connecte les sessions de glissement du moteur ; rendez une partie `drag-handle` pour une poignée. |
| `filterQuery` | `string` | `""` | Masque ou met en évidence les lignes correspondantes. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Présentation du filtre. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Résolu à partir de l'élément monté. |
| `animate` | `boolean` | `false` | Conserve un groupe en repli jusqu'à la fin de `waitForExit`. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Rend une tranche plate fenêtrée. |

## Agent Skill

Voir [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
