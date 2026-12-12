# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Primitives d'arborescence headless accessibles et sans dépendances pour React, Vue, Svelte et JavaScript vanilla. Utilisez-les lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin de la navigation clavier, des cases à trois états, du filtrage, du glisser-déposer et du chargement paresseux sans kit UI complet.

- Un cœur indépendant du framework : modèle, mise à plat, sélection, cases à cocher, règles de glissement, filtres, virtualisation.
- Quatre adaptateurs : React, Vue, Svelte et une API programmatique vanilla.
- Une structure de ligne unique : `[data-slot="tree-item-row"]` dans chaque `[role="treeitem"]`, avec le groupe imbriqué en tant que frère.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez-le lorsque l'arbre de votre design system est difficile à restyler, ou lorsque vous avez besoin d'une navigation clavier accessible, de cases à trois états et d'un chargement paresseux sans importer un kit UI complet.

## Packages

| Paquet | Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/treeview` | Cœur sans framework | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) |

Chaque adaptateur s'associe à `@zealakit/treeview` et `@zealakit/ui-engine` (`^1.0.0-beta.3`), ou vous pouvez installer `@zealakit/treeview` + `@zealakit/ui-engine` directement pour un usage headless.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Chaque ligne rend un conteneur de contenu et garde le groupe imbriqué à l'extérieur. Voici la structure que votre CSS doit cibler :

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

Appliquez `display: flex` sur la ligne, jamais sur le treeitem. En mode vertical les lignes s'empilent ; avec `orientation="horizontal"`, le treeitem devient lui-même un conteneur flex horizontal et le groupe s'empile sous la ligne, produisant un diagramme ramifié.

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

| Fonctionnalité | Option ou hook | Balisage |
| --- | --- | --- |
| Disposition horizontale | `orientation="horizontal"` | `aria-orientation`, `data-orientation` sur l'arbre |
| Glisser-déposer au pointeur | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Filtrage | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` sur l'arbre si explicite |
| Repli animé | `animate` | `data-state="closing"` sur le groupe jusqu'à la fin de la sortie |
| Virtualisation | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Chaque exemple est une vitrine exécutable à quatre cas (vertical, horizontal, structure de dossiers et glisser-déposer interactif) :

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Intégration Vanilla](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [Intégration React](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Intégration Vue](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Intégration Svelte](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
