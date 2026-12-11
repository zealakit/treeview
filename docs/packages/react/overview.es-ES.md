# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Partes headless de vista de árbol para React. `useTree` gestiona el controlador independiente del framework; las partes renderizan ARIA y estado `data-*` y te dejan el estilo a ti.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Úsalo cuando el árbol de tu sistema de diseño sea difícil de personalizar o cuando necesites navegación por teclado accesible, casillas triestado y carga diferida sin añadir un kit completo.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

Compatible con React 18 y 19 (`@zealakit/ui-engine` `^1.0.0-beta.3`).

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | Datos planos o anidados. |
| `getId` | `(item) => TreeKey` | **required** | Id estable. |
| `getChildren` | `(item) => T[] \| null` | — | Datos anidados; `null` marca una rama diferida. |
| `getParentId` | `(item) => TreeKey \| null` | — | Datos planos en lugar de `getChildren`. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | Modelo de selección. |
| `checkable` | `boolean \| CheckableOptions` | — | Casillas triestado; fuerza `selectionMode: "none"`. |
| `defaultExpanded` | `TreeKey[]` | `[]` | Expansión no controlada. |
| `expanded` | `TreeKey[]` | — | Expansión controlada. |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | Carga diferida con `AbortSignal`. |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | Devuelve `false` para revertir un movimiento optimista. |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | Habilita renombrado con F2/inline. |
| `renderRow` | `(row) => ReactNode` | **required** | Contenido de fila para reescrituras anidadas. |
| `onController` | `(controller) => void` | — | Recibe el controlador para llamadas imperativas. |
| `...` | tree options | — | Las opciones de selección, foco, casillas, mensajes y región se reenvían al núcleo. |

## Parts

`TreeItems` (render prop), `TreeItem`, `TreeGroup`, `TreeItemIndent`, `TreeItemToggle`, `TreeItemCheckbox`, `TreeItemLabel`, `TreeItemStatus`, `TreeItemRenameInput`, `TreeItemRenameError`, `TreeItemAction`, `TreeEmpty`. Cada parte admite `asChild`, ejecuta primero los manejadores del usuario y mantiene los hooks `data-slot`.

## Styling hooks

| Atributo | Dónde | Propósito |
| --- | --- | --- |
| `data-slot` | cada parte | Selector estable. |
| `--tree-level` | fila | Profundidad de sangría. |
| `data-state="open\|closed"` | fila padre | Expansión. |
| `data-selected`, `data-checked`, `data-focused` | fila | Estado. |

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

`TreeItem` renderiza `[data-slot="tree-item-row"]` alrededor de sus hijos y mantiene `<TreeGroup>` como hermano. Estiliza la fila, nunca el treeitem.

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

`TreeItemDragHandle` renderiza el agarre de arrastre accesible.

## Agent Skill

Consulta [skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md).

## License

MIT © Zealakit
