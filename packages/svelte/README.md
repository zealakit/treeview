# @zealakit/treeview-svelte

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.vi-VN.md) · [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.zh-CN.md) · [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ru-RU.md) · [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.es-ES.md) · [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.lo-LA.md) · [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.de-DE.md)

Headless tree view parts for Svelte 5. `createTree` wraps the framework-free controller in runes; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Quick Install & Usage

```bash
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
```

```svelte
<script lang="ts">
  import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-svelte";
</script>

<Tree aria-label="Files" {items} getId={(i) => i.id} getTextValue={(i) => i.name}>
  <TreeItems>
    {#snippet children(row)}
      <TreeItem {row}>
        <TreeItemToggle />
        <TreeItemLabel>{row.item.name}</TreeItemLabel>
      </TreeItem>
    {/snippet}
  </TreeItems>
</Tree>
```

---

### 👉 [Read full documentation](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/treeview/blob/main/LICENSE).
