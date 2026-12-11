# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Headless-TreeView-Teile für React. `useTree` verwaltet den frameworkfreien Controller; die Teile rendern ARIA und `data-*`-Status und überlassen das Styling Ihnen.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Nutzen Sie es, wenn sich der Baum Ihres Design-Systems schwer neu stylen lässt — oder wenn Sie barrierefreie Tastaturnavigation, Tri-State-Checkboxen und Lazy Loading ohne ein komplettes UI-Kit benötigen.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

React 18 und 19 werden unterstützt (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flache oder verschachtelte Daten. |
| `getId` | `(item) => TreeKey` | **required** | Stabile ID. |
| `getChildren` | `(item) => T[] \| null` | — | Verschachtelte Daten; `null` markiert einen Lazy-Zweig. |
| `getParentId` | `(item) => TreeKey \| null` | — | Flache Daten anstelle von `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Auswahlmodell. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-State-Checkboxen; erzwingt `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Unkontrolliertes Aufklappen. |
| `expanded` | `TreeKey[]` | — | Kontrolliertes Aufklappen. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy Loading mit `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | `false` zurückgeben, um eine optimistische Verschiebung zurückzusetzen. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Aktiviert F2-/Inline-Umbenennung. |
| `renderRow` | `(row) => ReactNode` | **required** | Zeileninhalt für verschachtelte Rewrites. |
| `onController` | `(controller) => void` | — | Controller für imperative Aufrufe erhalten. |
| `...` | tree options | — | Auswahl-, Fokus-, Check-, Nachrichten- und Region-Optionen werden an den Kern weitergeleitet. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Jeder Teil unterstützt `asChild`, führt Benutzer-Handler zuerst aus und behält `data-slot`-Hooks bei.

## Styling hooks

| Attribut | Wo | Zweck |
| --- | --- | --- |
| `data-slot` | jeder Teil | Stabiler Selektor. |
| `--tree-level` | Zeile | Einrückungstiefe. |
| `data-state="open\|closed"` | Elternzeile | Auf-/Zuklappen. |
| `data-selected`, `data-checked`, `data-focused` | Zeile | Zustand. |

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

`TreeItem` rendert `[data-slot="tree-item-row"]` um seine Kinder und behält `<TreeGroup>` als Geschwisterelement. Stylen Sie die Zeile, niemals das treeitem.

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

`TreeItemDragHandle` rendert den barrierefreien Drag-Griff.

## Agent Skill

Siehe [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
