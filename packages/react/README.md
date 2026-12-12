# @zealakit/treeview-react

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) · [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) · [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) · [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) · [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) · [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

Headless tree view parts for React. `useTree` owns the framework-free controller; the parts render ARIA and `data-*` state and leave styling to you.

> **Note**
> TreeView is not a replacement for a full UI library. Use it when your design system's tree is hard to restyle — or when you need accessible keyboard navigation, tri-state checks, and lazy loading without pulling in a full UI kit.

## Quick Install & Usage

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

```tsx
import { Tree, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-react";

const row = (item) => (
  <TreeItem row={item} key={String(item.id)}>
    <TreeItemToggle />
    <TreeItemLabel>{item.item.name}</TreeItemLabel>
  </TreeItem>
);
```

---

### 👉 [Read full documentation](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/treeview/blob/main/LICENSE).
