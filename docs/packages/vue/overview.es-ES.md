# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Partes headless de vista de árbol para Vue 3.5+. `useTree` gestiona el controlador independiente del framework; las partes renderizan ARIA y estado `data-*` y te dejan el estilo a ti.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Úsalo cuando el árbol de tu sistema de diseño sea difícil de personalizar o cuando necesites navegación por teclado accesible, casillas triestado y carga diferida sin añadir un kit completo.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Compatible con Vue 3.5+ (`@zealakit/ui-engine` `^1.0.0-beta.3`).

## Quick start

```vue
<script setup lang="ts">
import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-vue";
</script>

<template>
  <Tree
    aria-label="Files"
    :items="items"
    :get-id="(item) => item.id"
    :get-text-value="(item) => item.name"
    :get-children="(item) => item.children ?? []"
    :default-expanded="['docs']"
  >
    <TreeItems v-slot="{ row: item }">
      <TreeItem :row="item">
        <TreeItemToggle />
        <TreeItemLabel>{{ item.item.name }}</TreeItemLabel>
      </TreeItem>
    </TreeItems>
  </Tree>
</template>
```

## Props

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Datos planos o anidados. |
| `getId` | `(item) => TreeKey` | **required** | Id estable. |
| `getChildren` | `(item) => T[] \| null` | — | Datos anidados; `null` marca una rama diferida. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modelo de selección. |
| `checkable` | `boolean \| CheckableOptions` | — | Casillas triestado. |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | Campos controlados o `v-model:*`. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Carga diferida con soporte de cancelación. |
| `onMove` / `onRename` | callbacks | — | Movimiento optimista y renombrado inline. |
| `onContextMenu` | `(event) => void` | — | Emite `{ id, ids, clientX, clientY }`. |

## Parts

`TreeItems` (scoped slot), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. No se distribuyen SFC `.vue`.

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

`TreeItem` envuelve la salida de su slot en `[data-slot="tree-item-row"]` y mantiene `TreeGroup` como hermano. Estiliza la fila, nunca el treeitem.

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

Consulta [skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md).

## License

MIT © Zealakit
