# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Headless-TreeView-Teile für Svelte 5. `createTree` kapselt den frameworkfreien Controller in Runes; die Teile rendern ARIA und `data-*`-Status und überlassen das Styling Ihnen.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Nutzen Sie es, wenn sich der Baum Ihres Design-Systems schwer neu stylen lässt — oder wenn Sie barrierefreie Tastaturnavigation, Tri-State-Checkboxen und Lazy Loading ohne ein komplettes UI-Kit benötigen.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Svelte 5.20+ wird unterstützt (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flache oder verschachtelte Daten. |
| `getId` | `(item) => TreeKey` | **required** | Stabile ID. |
| `getChildren` | `(item) => T[] \| null` | — | Verschachtelte Daten; `null` markiert einen Lazy-Zweig. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Auswahlmodell. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-State-Checkboxen. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | `$bindable`-Felder. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy Loading mit Abbruchunterstützung. |
| `onContextMenu` | `(event) => void` | — | Sendet `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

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

`TreeItem.svelte` umschließt sein Children-Snippet mit `[data-slot="tree-item-row"]` und behält `TreeGroup` als Geschwisterelement. Stylen Sie die Zeile, niemals das treeitem.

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

Siehe [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
