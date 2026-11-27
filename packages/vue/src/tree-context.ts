import { inject } from "vue";
import type { ComputedRef, InjectionKey, ShallowRef, VNodeChild } from "vue";
import type { TreeController, TreeKey, TreeRow } from "@zealakit/treeview-core";

export type TreeContextValue = {
  readonly controller: TreeController<unknown>;
  readonly treeId: string;
  readonly version: ShallowRef<number>;
  readonly renderRow: (row: TreeRow<unknown>) => VNodeChild;
  readonly registerRow: (id: TreeKey, element: HTMLElement | null) => void;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  readonly virtual?: boolean | undefined;
};

export const TreeContextKey: InjectionKey<TreeContextValue> =
  Symbol("zealakit-tree");

export const RowContextKey: InjectionKey<ComputedRef<TreeRow<unknown>>> =
  Symbol("zealakit-tree-row");

export function useTreeContext(): TreeContextValue {
  const value = inject(TreeContextKey, null);
  if (value === null) {
    throw new Error("TreeView: a tree part must be rendered inside <Tree>.");
  }
  return value;
}

export function useRowRef(): ComputedRef<TreeRow<unknown>> {
  const value = inject(RowContextKey, null);
  if (value === null) {
    throw new Error("TreeView: this part must be inside <TreeItem>.");
  }
  return value;
}
