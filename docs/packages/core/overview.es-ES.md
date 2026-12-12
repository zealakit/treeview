# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

Núcleo headless de vista de árbol independiente del framework compartido por todos los adaptadores `@zealakit/treeview-*`: modelo de datos, aplanamiento, selección, casillas triestado, carga diferida, reglas de movimiento, persistencia, mapeo de teclado y propiedades ARIA.

> **Note**
>
> TreeView no reemplaza a una biblioteca de UI completa. Usa `@zealakit/treeview` directamente al construir un renderizador propio o integración con otro framework; para React, Vue, Svelte o Vanilla DOM, combínalo con el adaptador `@zealakit/treeview-*` correspondiente.

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| Exportación | Tipo | Descripción |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | Crea el controlador headless de estado del árbol. |
| `TreeOptions` | type | Opciones de configuración para elementos, selección, casillas, carga diferida y filtrado. |
| `TreeController` | type | Controlador imperativo con suscripción de estado, comandos y getters de props. |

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
