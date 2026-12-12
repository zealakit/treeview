# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

Programmatische Headless-TreeView für Vanilla JavaScript. `createTree` erstellt Zeilen mit Keys sowie verschachtelte Gruppen, verdrahtet die Tastatur- und Zeigerebene und überlässt jede visuelle Entscheidung Ihrem CSS.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Nutzen Sie es, wenn sich der Baum Ihres Design-Systems schwer neu stylen lässt — oder wenn Sie barrierefreie Tastaturnavigation, Tri-State-Checkboxen und Lazy Loading ohne ein komplettes UI-Kit benötigen.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Export | Typ | Beschreibung |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Erstellt den Baum in `root`; nur programmatisch. |
| `VanillaTreeOptions` | type | `TreeOptions` plus `renderRow`, `renderEmpty` und `onContextMenu`. |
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

`refresh()` rendert nach einer externen Änderung neu; bei Zustandsänderungen des Controllers rendert der Baum bereits automatisch neu. `scrollToNode(id, { focus: true })` deckt Lazy-Vorfahren auf, scrollt und fokussiert. `destroy()` entfernt jedes vom Baum hinzugefügte Element, jeden Listener und jedes Attribut.

## Styling hooks

| Attribut | Wo | Zweck |
| --- | --- | --- |
| `data-slot="tree-item"` | Zeile | Zeilencontainer. |
| `data-level`, `--tree-level` | Zeile | Tiefe für Einrückung. |
| `data-state="open\|closed"` | Elternzeile | Auf-/Zuklappen. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | Zeile | Zustand. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | Teile | Interaktive Teile. |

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

Zeilen rendern `[data-slot="tree-item-row"]` und verschachtelte Gruppen rendern `[role="group"][data-slot="tree-group"]` als Geschwisterelement. Stylen Sie die Zeile, niemals das treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Diagrammrichtung; horizontal nutzt Left/Right für die Tiefe. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Verdrahtet Engine-Drag-Sessions; rendern Sie einen `drag-handle`-Teil als Griff. |
| `filterQuery` | `string` | `""` | Blendet passende Zeilen aus oder hebt sie hervor. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Darstellung der Filterung. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Wird anhand des gemounteten Elements aufgelöst. |
| `animate` | `boolean` | `false` | Hält eine zuklappende Gruppe, bis `waitForExit` abgeschlossen ist. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Rendert einen gefensterten flachen Ausschnitt. |

## Agent Skill

Siehe [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
