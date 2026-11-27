import { getContext, setContext } from "svelte";
import type { Snippet } from "svelte";
import type { TreeController, TreeKey, TreeRow } from "@zealakit/treeview-core";
import type { TreeHandle } from "./create-tree.svelte.js";

/** What `<Tree>` publishes to its parts. */
export type TreeContextValue<T> = {
  readonly tree: TreeHandle<T>;
  readonly controller: TreeController<T>;
  readonly treeId: string;
  readonly renderRow: Snippet<[TreeRow<T>]> | null;
  readonly registerRow: (id: TreeKey, element: HTMLElement | null) => void;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  readonly virtual?: boolean | undefined;
};

/** What `<TreeItem>` publishes to the cells inside one row. */
export type RowContextValue<T> = {
  readonly row: TreeRow<T>;
};

const TREE_CONTEXT = Symbol("zealakit-tree");
const ROW_CONTEXT = Symbol("zealakit-tree-row");

export function setTreeContext<T>(value: TreeContextValue<T>): void {
  setContext(TREE_CONTEXT, value as unknown as TreeContextValue<unknown>);
}

export function getTreeContext<T>(): TreeContextValue<T> {
  const value = getContext<TreeContextValue<unknown> | undefined>(TREE_CONTEXT);
  if (value === undefined) {
    throw new Error("TreeView: a tree part must be rendered inside <Tree>.");
  }
  return value as unknown as TreeContextValue<T>;
}

export function setRowContext<T>(value: RowContextValue<T>): void {
  setContext(ROW_CONTEXT, value as unknown as RowContextValue<unknown>);
}

export function getRowContext<T>(): RowContextValue<T> {
  const value = getContext<RowContextValue<unknown> | undefined>(ROW_CONTEXT);
  if (value === undefined) {
    throw new Error("TreeView: this part must be inside <TreeItem>.");
  }
  return value as unknown as RowContextValue<T>;
}
