# @zealakit/treeview-react

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/react/overview.de-DE.md)

React 向けのヘッドレスツリービューパーツです。`useTree` がフレームワーク非依存のコントローラーを保持し、各パーツが ARIA と `data-*` 状態を描画してスタイリングは利用側に委ねます。

> **Note**
>
> TreeView はフル UI ライブラリの代替ではありません。デザインシステムのツリーが再スタイリングしにくい場合や、フル UI キットを導入せずにアクセシブルなキーボード操作、トライステートチェック、遅延読み込みが必要な場合に使用してください。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-react @zealakit/ui-engine
```

React 18 および 19 に対応しています（`@zealakit/ui-engine` `^1.0.0-beta.2`）。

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

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | フラットまたはネストされたデータ。 |
| `getId` | `(item) => TreeKey` | **required** | 安定した id。 |
| `getChildren` | `(item) => T[] \| null` | — | ネストされたデータ。`null` は遅延ブランチを示します。 |
| `getParentId` | `(item) => TreeKey \| null` | — | `getChildren` の代わりのフラットデータ。 |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | 選択モデル。 |
| `checkable` | `boolean \| CheckableOptions` | — | トライステートチェックボックス。`selectionMode: "none"` を強制します。 |
| `defaultExpanded` | `TreeKey[]` | `[]` | 非制御の展開状態。 |
| `expanded` | `TreeKey[]` | — | 制御された展開状態。 |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | `AbortSignal` 付き遅延読み込み。 |
| `onMove` | `(event) => boolean \| Promise<boolean>` | — | 楽観的移動を戻すには `false` を返します。 |
| `onRename` | `(id, name) => boolean \| Promise<boolean>` | — | F2/インラインリネームを有効化します。 |
| `renderRow` | `(row) => ReactNode` | **required** | ネスト再描画用の行コンテンツ。 |
| `onController` | `(controller) => void` | — | 命令型呼び出し用にコントローラーを受け取ります。 |
| `...` | tree options | — | 選択、フォーカス、チェック、メッセージ、リージョンのオプションはコアへ転送されます。 |

## Parts

`TreeItems`（render prop）、`TreeItem`、`TreeGroup`、`TreeItemIndent`、`TreeItemToggle`、`TreeItemCheckbox`、`TreeItemLabel`、`TreeItemStatus`、`TreeItemRenameInput`、`TreeItemRenameError`、`TreeItemAction`、`TreeEmpty`。すべてのパーツが `asChild` に対応し、ユーザーハンドラーを先に実行して `data-slot` フックを保持します。

## Styling hooks

| 属性 | 場所 | 目的 |
| --- | --- | --- |
| `data-slot` | 各パーツ | 安定したセレクター。 |
| `--tree-level` | row | インデントの深さ。 |
| `data-state="open\|closed"` | parent row | 展開状態。 |
| `data-selected`, `data-checked`, `data-focused` | row | 状態。 |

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

`TreeItem` は子要素を `[data-slot="tree-item-row"]` で囲み、`<TreeGroup>` を兄弟要素として保持します。treeitem ではなく行にスタイルを適用してください。

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 props

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 図の方向。 |
| `draggable` | `boolean \| TreeDragConfig` | `false` | ドラッグセッションを追加します。`TreeItemDragHandle` と併用してください。 |
| `filterQuery` / `defaultFilterQuery` | `string` | `""` | フィルタ入力。 |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | フィルタ表示方法。 |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | RTL サポート。 |
| `animate` | `boolean` | `false` | 折りたたみアニメーション状態。 |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | ウィンドウ化された行。 |

`TreeItemDragHandle` はアクセシブルなドラッググリップを描画します。

## Agent Skill

[skills/treeview-react.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-react.md) を参照してください。

## License

MIT © Zealakit
