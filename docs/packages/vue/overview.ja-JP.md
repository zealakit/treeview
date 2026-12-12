# @zealakit/treeview-vue

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vue/overview.de-DE.md)

Vue 3.5+ 向けのヘッドレスツリービューパーツです。`useTree` がフレームワーク非依存のコントローラーを保持し、各パーツが ARIA と `data-*` 状態を描画してスタイリングは利用側に委ねます。

> **Note**
>
> TreeView はフル UI ライブラリの代替ではありません。デザインシステムのツリーが再スタイリングしにくい場合や、フル UI キットを導入せずにアクセシブルなキーボード操作、トライステートチェック、遅延読み込みが必要な場合に使用してください。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vue @zealakit/ui-engine
```

Vue 3.5+ に対応しています（`@zealakit/ui-engine` `^1.0.0-beta.3`）。

## Quick start

```vue
<script setup lang="ts">
import { Tree, TreeItems, TreeItem, TreeItemLabel, TreeItemToggle } from "@zealakit/treeview-vue";
</script>

<template>
  <Tree
    aria-label="Files"
    :items="items"
    :get-id="(item) => item.id"
    :get-text-value="(item) => item.name"
    :get-children="(item) => item.children ?? []"
    :default-expanded="['docs']"
  >
    <TreeItems v-slot="{ row: item }">
      <TreeItem :row="item">
        <TreeItemToggle />
        <TreeItemLabel>{{ item.item.name }}</TreeItemLabel>
      </TreeItem>
    </TreeItems>
  </Tree>
</template>
```

## Props

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | **required** | フラットまたはネストされたデータ。 |
| `getId` | `(item) => TreeKey` | **required** | 安定した id。 |
| `getChildren` | `(item) => T[] \| null` | — | ネストされたデータ。`null` は遅延ブランチを示します。 |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"single"` | 選択モデル。 |
| `checkable` | `boolean \| CheckableOptions` | — | トライステートチェックボックス。 |
| `expanded` / `selected` / `checked` | `TreeKey[]` | — | 制御されたフィールドまたは `v-model:*`。 |
| `loadChildren` | `(id, item, signal) => Promise<T[]>` | — | 中止対応の遅延読み込み。 |
| `onMove` / `onRename` | callbacks | — | 楽観的移動とインラインリネーム。 |
| `onContextMenu` | `(event) => void` | — | `{ id, ids, clientX, clientY }` を送出します。 |

## Parts

`TreeItems`（スコープ付きスロット）、`TreeItem`、`TreeGroup`、`TreeItemIndent`、`TreeItemToggle`、`TreeItemCheckbox`、`TreeItemLabel`、`TreeItemStatus`、`TreeItemRenameInput`、`TreeItemRenameError`、`TreeItemAction`、`TreeEmpty`。`.vue` SFC は同梱されません。

## Styling hooks

| 属性 | 場所 | 目的 |
| --- | --- | --- |
| `data-slot` | 各パーツ | 安定したセレクター。 |
| `--tree-level` | row | インデントの深さ。 |
| `data-state="open\|closed"` | parent row | 展開状態。 |
| `data-selected`, `data-checked`, `data-focused` | row | 状態。 |

## Vietnamese messages

```ts
const messages = {
  loading: (label: string) => `Đang tải ${label}`,
  loadError: (label: string, error: string) => `Không tải được ${label}. ${error}`,
};
```

## Layout and orientation

`TreeItem` はスロット出力を `[data-slot="tree-item-row"]` で囲み、`TreeGroup` を兄弟要素として保持します。treeitem ではなく行にスタイルを適用してください。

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

## Agent Skill

[skills/treeview-vue.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vue.md) を参照してください。

## License

MIT © Zealakit
