# @zealakit/treeview

[English](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/treeview/blob/main/docs/packages/core/overview.de-DE.md)

すべての `@zealakit/treeview-*` アダプターで共有されるフレームワーク非依存のヘッドレスツリービューカーネルです。データモデル、フラット化、選択、トライステートチェック、遅延読み込み、移動ルール、永続化、キーボードマッピング、ARIA プロパティを提供します。

> **Note**
>
> TreeView はフル UI ライブラリの代替ではありません。カスタムレンダラーやフレームワーク連携を構築する場合は `@zealakit/treeview` を直接使用し、React、Vue、Svelte、Vanilla DOM では対応する `@zealakit/treeview-*` アダプターと組み合わせてください。

## Install

```bash
pnpm add @zealakit/treeview @zealakit/ui-engine
```

## Public API

| エクスポート | 型 | 説明 |
| --- | --- | --- |
| `createTreeController` | `(options) => TreeController` | ヘッドレスツリー状態コントローラーを作成します。 |
| `TreeOptions` | type | 項目、選択、チェック、遅延読み込み、フィルタリングの設定オプション。 |
| `TreeController` | type | 状態購読、コマンド、prop ゲッターを備えた命令型コントローラー。 |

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
