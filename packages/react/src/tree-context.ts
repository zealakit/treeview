import { createContext, useContext } from "react";
import type { TreeController, TreeKey } from "@zealakit/treeview-core";

export type TreeContextValue<T> = {
  readonly controller: TreeController<T>;
  readonly treeId: string;
  readonly renderRow: (
    row: import("@zealakit/treeview-core").TreeRow<T>,
  ) => React.ReactNode;
  readonly registerRow: (id: TreeKey, element: HTMLElement | null) => void;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
};

export const TreeContext = createContext<TreeContextValue<unknown> | null>(
  null,
);

export function useTreeContext<T>(): TreeContextValue<T> {
  const value = useContext(TreeContext);
  if (value === null) {
    throw new Error("TreeView: a tree part must be rendered inside <Tree>.");
  }
  return value as TreeContextValue<T>;
}
