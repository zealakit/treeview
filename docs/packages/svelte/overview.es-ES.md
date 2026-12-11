# @zealakit/treeview-svelte

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Partes headless de vista de árbol para Svelte 5. `createTree` envuelve el controlador independiente del framework en runes; las partes renderizan ARIA y estado `data-*` y te dejan el estilo a ti.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Úsalo cuando el árbol de tu sistema de diseño sea difícil de personalizar o cuando necesites navegación por teclado accesible, casillas triestado y carga diferida sin añadir un kit completo.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

Compatible con Svelte 5.20+ (`@zealakit/ui-engine` `^1.0.0-beta.2`).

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Datos planos o anidados. |
| `getId` | `(item) => TreeKey` | **required** | Id estable. |
| `getChildren` | `(item) => T[] \| null` | — | Datos anidados; `null` marca una rama diferida. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modelo de selección. |
| `checkable` | `boolean \| CheckableOptions` | — | Casillas triestado. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Campos `$bindable`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Carga diferida con soporte de cancelación. |
| `onContextMenu` | `(event) => void` | — | Emite `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (children snippet), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`.

## Styling hooks

| Atributo | Dónde | Propósito |
| --- | --- | --- |
| `data-slot` | cada parte | Selector estable. |
| `--tree-level` | fila | Profundidad de sangría. |
| `data-state="open\|closed"` | fila padre | Expansión. |
| `data-selected`, `data-checked`, `data-focused` | fila | Estado. |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem.svelte` envuelve su snippet de hijos en `[data-slot="tree-item-row"]` y mantiene `TreeGroup` como hermano. Estiliza la fila, nunca el treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Dirección del diagrama. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Añade sesiones de arrastre; combínalo con `TreeItemDragHandle`. |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | Entrada de filtrado. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Presentación del filtro. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Soporte RTL. |
| `animate` | `boolean` | `false` | Estado de colapso animado. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Filas en ventana. |

## Agent Skill

Consulta [skills/treeview-svelte.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md).

## License

MIT © Zealakit
