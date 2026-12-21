"use client";

import { createContext, useContext } from "react";
import type { TreeController, TreeKey, TreeRow } from "@zealakit/treeview";

export type TreeContextValue<T> = {
  readonly controller: TreeController<T>;
  readonly treeId: string;
  readonly renderRow: (row: TreeRow<T>) => React.ReactNode;
  readonly registerRow: (id: TreeKey, element: HTMLElement | null) => void;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  /** When true the adapter renders a flat virtual window instead of groups. */
  readonly virtual?: boolean | undefined;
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
