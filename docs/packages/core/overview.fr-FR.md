# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

Noyau d'arborescence headless sans framework partagé par tous les adaptateurs `@zealakit/treeview-*` : modèle de données, mise à plat, sélection, cases à trois états, chargement paresseux, règles de déplacement, persistance, raccourcis clavier et propriétés ARIA.

> **Note**
>
> TreeView ne remplace pas une bibliothèque UI complète. Utilisez `@zealakit/treeview` directement pour construire un moteur de rendu personnalisé ou une intégration framework ; pour React, Vue, Svelte ou Vanilla DOM, associez-le à l'adaptateur `@zealakit/treeview-*` correspondant.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Export | Type | Description |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Crée le contrôleur d'état headless de l'arborescence. |
| `TreeOptions` | type | Options de configuration pour les éléments, la sélection, les cases, le chargement paresseux et le filtrage. |
| `TreeController` | type | Contrôleur impératif avec abonnement d'état, commandes et accesseurs de props. |

## Usage

```ts
import { createTreeController } from "@zealakit/treeview";

const controller = createTreeController({
  items: [
    { id: "docs", name: "Documents", children: [{ id: "readme", name: "README.md" }] },
  ],
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["docs"],
});

const snapshot = controller.getSnapshot();
console.log(snapshot.rows.map((row) => row.id));
```
