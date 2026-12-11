# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Primitivas de vista de árbol headless, accesibles y sin dependencias para React, Vue, Svelte y JavaScript vanilla. Úsalas cuando el árbol de tu sistema de diseño sea difícil de reestilizar o cuando necesites navegación por teclado, casillas triestado, filtrado, arrastrar y soltar y carga diferida sin un kit de UI completo.

- Un núcleo independiente del framework: modelo, aplanamiento, selección, casillas, reglas de arrastre, filtros y virtualización.
- Cuatro adaptadores: React, Vue, Svelte y una API programática vanilla.
- Una estructura de fila: `[data-slot="tree-item-row"]` dentro de cada `[role="treeitem"]`, con el grupo anidado como hermano.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Úsalo cuando el árbol de tu sistema de diseño sea difícil de personalizar o cuando necesites navegación por teclado accesible, casillas triestado y carga diferida sin añadir un kit completo.

## Packages

| Paquete | Entorno | Documentación |
| --- | --- | --- |
| `@zealakit/treeview` | Núcleo sin framework | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) |

Cada adaptador se combina con `@zealakit/treeview` y `@zealakit/ui-engine` (`^1.0.0-beta.2`), o puedes instalar `@zealakit/treeview` + `@zealakit/ui-engine` directamente para uso headless.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Cada fila renderiza un contenedor de contenido y mantiene el grupo anidado fuera de él. Esta es la estructura a la que debe apuntar tu CSS:

```html
<div role="treeitem" data-slot="tree-item" data-level="1" data-state="open" data-orientation="vertical">
  <div data-slot="tree-item-row">
    <span data-slot="tree-item-toggle"></span>
    <span data-slot="tree-item-label">Documents</span>
  </div>
  <div role="group" data-slot="tree-group" data-state="open">
    <div role="treeitem" data-slot="tree-item" data-level="2">…</div>
  </div>
</div>
```

Aplica `display: flex` en la fila, nunca en el treeitem. En modo vertical las filas se apilan; con `orientation="horizontal"` el propio treeitem pasa a ser un contenedor flex horizontal y el grupo se apila debajo de la fila, formando un diagrama ramificado.

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2rem;
  padding-inline-start: calc((var(--tree-level) - 1) * 1.25rem + 0.5rem);
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1.5rem;
}
[role="tree"][data-orientation="horizontal"] [data-slot="tree-group"] {
  display: flex;
  flex-direction: column;
}
```

## Phase 2 capabilities

| Función | Opción o hook | Marcado |
| --- | --- | --- |
| Disposición horizontal | `orientation="horizontal"` | `aria-orientation`, `data-orientation` en el árbol |
| Arrastrar y soltar con puntero | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Filtrado | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` en el árbol cuando es explícito |
| Colapso animado | `animate` | `data-state="closing"` en el grupo hasta que termina la salida |
| Virtualización | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Cada ejemplo es una muestra ejecutable de cuatro casos (vertical, horizontal, estructura de carpetas y arrastrar y soltar interactivo):

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Integración Vanilla](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [Integración React](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Integración Vue](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Integración Svelte](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
