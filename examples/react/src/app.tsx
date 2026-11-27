import { useMemo, useState } from "react";
import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemCheckbox,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "@zealakit/treeview-react";
import type { TreeController, TreeRow } from "@zealakit/treeview-react";

type Node = {
  id: string;
  name: string;
  children?: Node[];
  lazy?: boolean;
};

const files: Node[] = [
  {
    id: "docs",
    name: "Documents",
    children: [
      { id: "report", name: "report.pdf" },
      { id: "notes", name: "notes.md" },
    ],
  },
  {
    id: "media",
    name: "Media",
    children: [{ id: "video", name: "Video", lazy: true }],
  },
  { id: "archive", name: "Archive" },
];

const nav: Node[] = [
  { id: "overview", name: "Overview" },
  {
    id: "guides",
    name: "Guides",
    children: [
      { id: "start", name: "Getting started" },
      { id: "api", name: "API reference" },
    ],
  },
  { id: "changelog", name: "Changelog" },
];

const outline: Node[] = [
  {
    id: "intro",
    name: "1. Introduction",
    children: [
      { id: "why", name: "1.1 Why a tree?" },
      { id: "scope", name: "1.2 Scope" },
    ],
  },
  { id: "usage", name: "2. Usage" },
];

const permissions: Node[] = [
  {
    id: "content",
    name: "Content",
    children: [
      { id: "view", name: "View" },
      { id: "edit", name: "Edit" },
      { id: "delete", name: "Delete" },
    ],
  },
  {
    id: "admin",
    name: "Administration",
    children: [
      { id: "users", name: "Users" },
      { id: "billing", name: "Billing" },
    ],
  },
];

const row = (item: TreeRow<Node>) => (
  <TreeItem row={item} key={String(item.id)}>
    <TreeItemToggle />
    <TreeItemCheckbox />
    <TreeItemLabel>{item.item.name}</TreeItemLabel>
  </TreeItem>
);

function Demo(props: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card">
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      {props.children}
    </section>
  );
}

function FileExplorer() {
  const [controller, setController] = useState<TreeController<Node> | null>(
    null,
  );
  const [status, setStatus] = useState("Ready");
  return (
    <Demo
      title="File Explorer"
      description="Multi-select, rename (F2), cut/paste and lazy folders."
    >
      <button
        type="button"
        onClick={() => {
          if (controller === null) return;
          controller.cut();
          void controller.paste();
          setStatus("Moved with Ctrl/Cmd+X / V");
        }}
      >
        Cut &amp; paste focused
      </button>
      <Tree<Node>
        aria-label="Files"
        items={files}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) =>
          item.lazy === true ? null : (item.children ?? [])
        }
        defaultExpanded={["docs"]}
        selectionMode="multiple"
        keyboardMove
        onRename={(id, name) => {
          setStatus(`Renamed ${id} to ${name}`);
        }}
        loadChildren={async (id) => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          return [
            { id: `${id}-one`, name: "clip.mp4" },
            { id: `${id}-two`, name: "raw.mov" },
          ];
        }}
        onController={setController}
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
        <TreeEmpty>No files</TreeEmpty>
      </Tree>
      <p aria-live="polite">{status}</p>
    </Demo>
  );
}

function Navigation() {
  return (
    <Demo
      title="Navigation"
      description="Single selection that does not follow focus."
    >
      <Tree<Node>
        aria-label="Navigation"
        items={nav}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["guides"]}
        selectionMode="single"
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
      </Tree>
    </Demo>
  );
}

function PermissionTree() {
  const [exported, setExported] = useState<string[]>([]);
  return (
    <Demo
      title="Permissions"
      description="Tri-state checkboxes with live exported ids."
    >
      <Tree<Node>
        aria-label="Permissions"
        items={permissions}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["content", "admin"]}
        checkable={{ strategy: "all" }}
        defaultChecked={["view"]}
        onCheckedChange={(ids) => setExported([...ids])}
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
      </Tree>
      <pre>{JSON.stringify(exported)}</pre>
    </Demo>
  );
}

function Outline() {
  return (
    <Demo
      title="Document outline"
      description="Read-only structure, all levels expanded."
    >
      <Tree<Node>
        aria-label="Outline"
        items={outline}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["intro"]}
        selectionMode="none"
        renderRow={(item) => (
          <TreeItem row={item} key={String(item.id)}>
            <TreeItemLabel>{item.item.name}</TreeItemLabel>
          </TreeItem>
        )}
      >
        <TreeItems>
          {(item) => (
            <TreeItem row={item} key={String(item.id)}>
              <TreeItemLabel>{item.item.name}</TreeItemLabel>
            </TreeItem>
          )}
        </TreeItems>
      </Tree>
    </Demo>
  );
}

export function App() {
  const views = useMemo(
    () => [
      { key: "files", label: "File Explorer", view: <FileExplorer /> },
      { key: "nav", label: "Navigation", view: <Navigation /> },
      { key: "perms", label: "Permissions", view: <PermissionTree /> },
      { key: "outline", label: "Outline", view: <Outline /> },
    ],
    [],
  );
  return (
    <main>
      <h1>Zealakit TreeView</h1>
      {views.map((entry) => (
        <div key={entry.key}>{entry.view}</div>
      ))}
    </main>
  );
}
