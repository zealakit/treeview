# @zealakit/treeview-vanilla

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/vanilla/overview.de-DE.md)

バニラ JavaScript 向けのプログラマティックなヘッドレスツリービューです。`createTree` はキー付きの行とネストされたグループを構築し、キーボードとポインターのレイヤーを接続して、見た目の決定をすべて CSS に委ねます。

> **Note**
>
> TreeView はフル UI ライブラリの代替ではありません。デザインシステムのツリーが再スタイリングしにくい場合や、フル UI キットを導入せずにアクセシブルなキーボード操作、トライステートチェック、遅延読み込みが必要な場合に使用してください。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/treeview-vanilla @zealakit/ui-engine
```

## Public API

| エクスポート | 型 | 説明 |
| --- | --- | --- |
| `createTree` | `(root, options) => VanillaTreeHandle` | `root` 内にツリーを構築します（プログラマティック専用）。 |
| `VanillaTreeOptions` | type | `TreeOptions` に `renderRow`、`renderEmpty`、`onContextMenu` を加えた型。 |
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

`refresh()` は外部変更後に再描画します。コントローラー状態の変化時は自動で再描画されます。`scrollToNode(id, { focus: true })` は遅延読み込みの祖先を展開し、スクロールしてフォーカスします。`destroy()` はツリーが追加したすべての要素、リスナー、属性を削除します。

## Styling hooks

| 属性 | 場所 | 目的 |
| --- | --- | --- |
| `data-slot="tree-item"` | row | 行コンテナ。 |
| `data-level`, `--tree-level` | row | インデント用の深さ。 |
| `data-state="open\|closed"` | parent row | 展開状態。 |
| `data-selected`, `data-checked`, `data-focused`, `data-cut` | row | 状態。 |
| `data-slot="tree-item-toggle"` / `checkbox"` / `label"` | parts | インタラクティブパーツ。 |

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

行は `[data-slot="tree-item-row"]` を描画し、ネストされたグループは `[role="group"][data-slot="tree-group"]` を兄弟要素として描画します。treeitem ではなく行にスタイルを適用してください。

```css
[data-slot="tree-item"] { display: block; }
[data-slot="tree-item-row"] { display: flex; align-items: center; gap: 0.375rem; min-height: 2rem; }
[role="tree"][data-orientation="horizontal"] [data-slot="tree-item"] { display: flex; flex-direction: row; gap: 1.5rem; }
```

## Phase 2 options

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 図の方向。horizontal では Left/Right で深さを操作します。 |
| `draggable` | `boolean \| TreeDragConfig` | `false` | エンジンのドラッグセッションを接続します。グリップ用に `drag-handle` パーツを描画してください。 |
| `filterQuery` | `string` | `""` | 一致する行を非表示または強調表示します。 |
| `filterMode` | `"hide" \| "highlight"` | `"hide"` | フィルタ表示方法。 |
| `dir` | `"ltr" \| "rtl" \| "auto"` | `"auto"` | マウントされた要素から解決します。 |
| `animate` | `boolean` | `false` | `waitForExit` が完了するまで折りたたみ中のグループを保持します。 |
| `virtualize` | `{ estimateRowHeight, overscan? }` | — | ウィンドウ化されたフラットスライスを描画します。 |

## Agent Skill

[skills/treeview-vanilla.md](https://github.com/zealakit/treeview/blob/main/skills/treeview-vanilla.md) を参照してください。

## License

MIT © Zealakit
