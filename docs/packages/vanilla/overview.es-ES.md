# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

Vista de árbol headless programática para JavaScript vanilla. `createTree` construye filas con clave y grupos anidados, conecta la capa de teclado y puntero y deja cada decisión visual a tu CSS.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Úsalo cuando el árbol de tu sistema de diseño sea difícil de personalizar o cuando necesites navegación por teclado accesible, casillas triestado y carga diferida sin añadir un kit completo.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| Exportación | Tipo | Descripción |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | Construye el árbol dentro de `root`; solo programático. |
| `VanillaTreeOptions` | type | `TreeOptions` más `renderRow`, `renderEmpty` y `onContextMenu`. |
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

`refresh()` vuelve a renderizar tras un cambio externo; el árbol ya se renderiza automáticamente cuando cambia el estado del controlador. `scrollToNode(id, { focus: true })` revela ancestros diferidos, desplaza y enfoca. `destroy()` elimina cada elemento, listener y atributo añadido por el árbol.

## Styling hooks

| Atributo | Dónde | Propósito |
| --- | --- | --- |
| `data-slot="tree-item"` | fila | Contenedor de fila. |
| `data-level`, `--tree-level` | fila | Profundidad para sangría. |
| `data-state="open\|closed"` | fila padre | Expansión. |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | fila | Estado. |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | partes | Partes interactivas. |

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

Las filas renderizan `[data-slot="tree-item-row"]` y los grupos anidados renderizan `[role="group"][data-slot="tree-group"]` como hermano. Estiliza la fila, nunca el treeitem.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | Dirección del diagrama; horizontal usa Left/Right para la profundidad. |
| `draggable` | `boolean \| TreeDragConfig` | `false` | Conecta sesiones de arrastre del motor; renderiza una parte `drag-handle` para el agarre. |
| `filterQuery` | `string` | `""` | Oculta o resalta filas coincidentes. |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | Presentación del filtro. |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | Se resuelve respecto al elemento montado. |
| `animate` | `boolean` | `false` | Mantiene un grupo en colapso hasta que finaliza `waitForExit`. |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | Renderiza una porción plana en ventana. |

## Agent Skill

Consulta [skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md).

## License

MIT © Zealakit
