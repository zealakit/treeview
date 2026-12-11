# Zealakit TreeView

[English](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/overview/overview.de-DE.md)

![Zealakit TreeView cover](https://github.com/zealakit/treeview/blob/main/assets/images/treeview-cover.jpg?raw=true)

React、Vue、Svelte、バニラ JavaScript 向けのアクセシブルで依存関係ゼロのヘッドレスツリービュープリミティブです。デザインシステムのツリーが再スタイリングしにくい場合や、フル UI キットを導入せずにキーボード操作、トライステートチェック、フィルタリング、ドラッグ＆ドロップ、遅延読み込みが必要な場合に使用します。

- フレームワーク非依存の単一コア：モデル、フラット化、選択、チェック、ドラッグ規則、フィルタ、仮想化。
- 4 つのアダプター：React、Vue、Svelte、およびプログラマティックな vanilla API。
- 単一の行構造：すべての `[role="treeitem"]` 内に `[data-slot="tree-item-row"]` を配置し、ネストされた group を兄弟要素として保持します。

> **Note**
>
> TreeView はフル UI ライブラリの代替ではありません。デザインシステムのツリーが再スタイリングしにくい場合や、フル UI キットを導入せずにアクセシブルなキーボード操作、トライステートチェック、遅延読み込みが必要な場合に使用してください。

## Packages

| パッケージ | ランタイム | ドキュメント |
| --- | --- | --- |
| `@zealakit/treeview` | フレームワーク非依存コア | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) |
| `@zealakit/treeview-react` | React 18/19 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) |
| `@zealakit/treeview-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) |
| `@zealakit/treeview-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/svelte/overview.ja-JP.md) |
| `@zealakit/treeview-vanilla` | Vanilla JS | [Overview](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) |

各アダプターは `@zealakit/treeview` と `@zealakit/ui-engine`（`^1.0.0-beta.3`）を組み合わせて使います。ヘッドレス用途では `@zealakit/treeview` + `@zealakit/ui-engine` を直接インストールすることもできます。

## Installation

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-svelte @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Row layout and orientation

各行はコンテンツラッパーを描画し、ネストされたグループをその外側に保持します。CSS は次の構造を対象にする必要があります。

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

`display: flex` は行に設定し、treeitem には設定しないでください。垂直モードでは行が縦に並び、`orientation="horizontal"` では treeitem 自体が水平 flex コンテナとなり、グループが行の下に積まれて分岐図を構成します。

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

| 機能 | オプションまたはフック | マークアップ |
| --- | --- | --- |
| 水平レイアウト | `orientation="horizontal"` | ツリー上の `aria-orientation`、`data-orientation` |
| ポインターによるドラッグ＆ドロップ | `draggable` + `TreeItemDragHandle` | `data-dragging`, `data-drop-position`, `data-drop-valid` |
| フィルタリング | `filterQuery`, `filterMode`, `autoExpandMatched` | `data-filter-match`, `data-filter-ancestor` |
| RTL | `dir="ltr" \| "rtl" \| "auto"` | 明示指定時のツリー上の `dir` |
| 折りたたみアニメーション | `animate` | 終了までグループの `data-state="closing"` を維持 |
| 仮想化 | `virtualize={{ estimateRowHeight }}` | `tree-virtual-spacer`, `tree-virtual-inner` |

## Examples

各サンプルは実行可能な 4 ケースのショーケース（垂直、水平、フォルダー構造、インタラクティブなドラッグ＆ドロップ）です。

```bash
pnpm --filter @zealakit/treeview-vanilla-example dev
pnpm --filter @zealakit/treeview-react-example dev
pnpm --filter @zealakit/treeview-vue-example dev
pnpm --filter @zealakit/treeview-svelte-example dev
pnpm --filter @zealakit/treeview-nextjs-example dev
```

## Agent Skills

- [Vanilla 連携](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md)
- [React 連携](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md)
- [Vue 連携](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md)
- [Svelte 連携](https://github.com/zealakit/treeview/blob/main/skills/treeview-svelte.md)

## License

MIT © Zealakit
