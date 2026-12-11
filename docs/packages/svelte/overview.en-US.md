# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Headless tree view parts for Svelte 5. `createTree` wraps the framework-free controller in runes; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
>
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Svelte 5.20+ is supported (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Flat or nested data. |
| `getId` | `(item) => TreeKey` | **required** | Stable id. |
| `getChildren` | `(item) => T[] \| null` | — | Nested data; `null` marks a lazy branch. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Selection model. |
| `checkable` | `boolean \| CheckableOptions` | — | Tri-state checkboxes. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | `$bindable` fields. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Lazy loading with abort support. |
| `onContextMenu` | `(event) => void` | — | Emits `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

## Styling hooks

| Attribute | Where | Purpose |
| --- | --- | --- |
| `data-slot` | every part | Stable selector. |
| `--tree-level` | row | Indentation depth. |
| `data-state="open\|closed"` | parent row | Expansion. |
| `data-selected`, `data-checked`, `data-focused` | row | State. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem.svelte` wraps its children snippet in `[data-slot="tree-item-row"]` and keeps `TreeGroup` as a sibling. Style the row, never the treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Diagram direction. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Adds drag sessions; pair with `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Filtering input. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Filter presentation. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | RTL support. |
| `animate` | `boolean` | `false` | Animated collapse state. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Windowed rows. |

## Agent Skill

See [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
