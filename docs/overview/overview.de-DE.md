# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

Barrierefreie, abhängigkeitsfreie Headless-TreeView-Primitive für React, Vue, Svelte und Vanilla JavaScript. Nutzen Sie sie, wenn sich der Baum Ihres Design-Systems schwer umstylen lässt oder wenn Sie Tastaturnavigation, Tri-State-Checkboxen, Filterung, Drag-and-Drop und Lazy Loading ohne vollständiges UI-Kit benötigen.

- Ein frameworkunabhängiger Kern: Modell, Flattening, Auswahl, Checkboxen, Drag-Regeln, Filter, Virtualisierung.
- Vier Adapter: React, Vue, Svelte und eine programmatische Vanilla-API.
- Ein Zeilenaufbau: `[data-slot="tree-item-row"]` in jedem `[role="treeitem"]`, mit der verschachtelten Gruppe als Geschwisterelement.

> **Note**
>
> TreeView ist kein Ersatz für eine vollständige UI-Bibliothek. Nutzen Sie es, wenn sich der Baum Ihres Design-Systems schwer neu stylen lässt — oder wenn Sie barrierefreie Tastaturnavigation, Tri-State-Checkboxen und Lazy Loading ohne ein komplettes UI-Kit benötigen.

## Packages

| Paket | Laufzeit | Dokumentation |
| --- | --- | --- |
| `@zealakit/treeview` | Frameworkfreier Kern | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md) |

Jeder Adapter arbeitet mit `@zealakit/treeview` und `@zealakit/ui-engine` (`^1.0.0-beta.2`) zusammen, oder Sie installieren `@zealakit/treeview` + `@zealakit/ui-engine` direkt für die Headless-Nutzung.

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

Jede Zeile rendert einen Inhalts-Wrapper und hält die verschachtelte Gruppe außerhalb. Dies ist die Struktur, auf die Ihr CSS abzielen muss:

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

Setzen Sie `display: flex` auf die Zeile, niemals auf das treeitem. Im vertikalen Modus stapeln sich die Zeilen; bei `orientation="horizontal"` wird das treeitem selbst zu einem horizontalen Flex-Container und die Gruppe stapelt sich unter der Zeile, wodurch ein Verzweigungsdiagramm entsteht.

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

| Funktion | Option oder Hook | Markup |
| --- | --- | --- |
| Horizontales Layout | `orientation="horizontal"` | `aria-orientation`, `data-orientation` am Baum |
| Zeiger-Drag-and-Drop | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| Filterung | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | `dir` am Baum, wenn explizit |
| Animiertes Einklappen | `animate` | `data-state="closing"` auf der Gruppe bis zum Ende des Exits |
| Virtualisierung | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

Jedes Beispiel ist ein ausführbarer Vier-Fälle-Showcase (vertikal, horizontal, Ordnerstruktur und interaktives Drag-and-Drop):

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Vanilla-Integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [React-Integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Vue-Integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Svelte-Integration](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
