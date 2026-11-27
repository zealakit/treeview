"use client";

import { useState } from "react";
import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemCheckbox,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "@zealakit/treeview-react";
import type { TreeRow } from "@zealakit/treeview-react";

type Node = { id: string; name: string; children?: Node[] };

const items: Node[] = [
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
    <TreeItemCheckbox />
    <TreeItemLabel>{item.item.name}</TreeItemLabel>
  </TreeItem>
);

export function TreeDemo() {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <div>
      <h2>Server-rendered outline</h2>
      <Tree<Node>
        aria-label="Server outline"
        items={items}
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

      <h2>Interactive permission tree</h2>
      <Tree<Node>
        aria-label="Permissions"
        items={items}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["src"]}
        checkable
        onCheckedChange={(ids) => setChecked(ids.map(String))}
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
        <TreeEmpty>No files</TreeEmpty>
      </Tree>
      <pre>{JSON.stringify(checked)}</pre>
    </div>
  );
}
