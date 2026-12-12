# @zealakit/treeview-vue

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) · [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) · [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) · [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) · [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) · [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Headless tree view parts for Vue 3.5+. `useTree` owns the framework-free controller; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Quick Install & Usage

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

```vue
<script setup lang="ts">
import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-vue";
</script>

<template>
  <Tree aria-label="Files" :items="items" :get-id="(i) => i.id" :get-text-value="(i) => i.name">
    <TreeItems v-slot="{ row }">
      <TreeItem :row="row">
        <TreeItemToggle />
        <TreeItemLabel>{{ row.item.name }}</TreeItemLabel>
      </TreeItem>
    </TreeItems>
  </Tree>
</template>
```

---

### 👉 [Read full documentation](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/treeview/blob/main/LICENSE).
