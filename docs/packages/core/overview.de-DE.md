# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

Frameworkfreier Headless-TreeView-Kern, der von jedem `@zealakit/treeview-*`-Adapter geteilt wird: Datenmodell, Flattening, Auswahl, Tri-State-Checkboxen, Lazy Loading, Verschieberegeln, Persistenz, Tastaturzuordnung und ARIA-Props.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Verwenden Sie `@zealakit/treeview` direkt, wenn Sie einen eigenen Renderer oder eine Framework-Integration bauen; für React, Vue, Svelte oder Vanilla DOM kombinieren Sie es mit dem passenden `@zealakit/treeview-*`-Adapter.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Export | Typ | Beschreibung |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Erstellt den Headless-Zustandscontroller für den Baum. |
| `TreeOptions` | type | Konfigurationsoptionen für Elemente, Auswahl, Checkboxen, Lazy Loading und Filterung. |
| `TreeController` | type | Imperativer Controller mit Zustandsabonnement, Befehlen und Prop-Gettern. |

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
