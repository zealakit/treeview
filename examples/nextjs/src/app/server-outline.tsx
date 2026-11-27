"use client";

// The Tree primitives rely on client hooks, so this outline lives behind a
// client boundary. Next still renders its default-expanded markup during SSR
// before any client JavaScript runs.

import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "@zealakit/treeview-react";
import type { TreeRow } from "@zealakit/treeview-react";

type Node = {
  id: string;
  name: string;
  children?: Node[];
};

const outline: Node[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "app", name: "app" },
      { id: "lib", name: "lib" },
    ],
  },
  { id: "package", name: "package.json" },
  { id: "readme", name: "README.md" },
];

const row = (item: TreeRow<Node>) => (
  <TreeItem row={item} key={String(item.id)}>
    <TreeItemToggle />
    <TreeItemLabel>{item.item.name}</TreeItemLabel>
  </TreeItem>
);

export function ServerOutline() {
  return (
    <Tree<Node>
      aria-label="Server outline"
      items={outline}
      getId={(item) => item.id}
      getTextValue={(item) => item.name}
      getChildren={(item) => item.children ?? []}
      defaultExpanded={["src"]}
      selectionMode="none"
      renderRow={row}
    >
      <TreeItems>{row}</TreeItems>
      <TreeEmpty>No files</TreeEmpty>
    </Tree>
  );
}
