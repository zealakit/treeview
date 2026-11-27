import { useEffect, useRef, useState } from "react";
import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemCheckbox,
  TreeItemDragHandle,
  TreeItemLabel,
  TreeItemRenameError,
  TreeItemRenameInput,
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

const docs: Node[] = [
  {
    id: "reports",
    name: "Reports",
    children: [
      { id: "bao-cao", name: "Báo cáo" },
      { id: "huong-dan", name: "Hướng dẫn" },
      { id: "archive", name: "Archive" },
    ],
  },
  {
    id: "guides",
    name: "Guides",
    children: [
      { id: "intro", name: "Introduction" },
      { id: "api", name: "API reference" },
    ],
  },
  { id: "changelog", name: "Changelog" },
];

const architecture: Node[] = [
  {
    id: "platform",
    name: "Zealakit Platform",
    children: [
      {
        id: "engine",
        name: "Core Engine",
        children: [
          { id: "focus", name: "Focus" },
          { id: "layers", name: "Layers" },
        ],
      },
      {
        id: "components",
        name: "Components",
        children: [
          { id: "treeview", name: "TreeView" },
          { id: "other", name: "Other primitives" },
        ],
      },
      { id: "tooling", name: "Tooling" },
    ],
  },
];

const folders: Node[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "components", name: "components" },
      { id: "index", name: "index.ts" },
    ],
  },
  {
    id: "cloud",
    name: "Cloud Drives",
    lazy: true,
  },
  { id: "readme", name: "README.md" },
];

const interactiveItems: Node[] = [
  {
    id: "team",
    name: "Team",
    children: [
      { id: "design", name: "Design" },
      { id: "engineering", name: "Engineering" },
    ],
  },
  { id: "shared", name: "Shared" },
];

function FolderIcon(props: {
  readonly open?: boolean;
  readonly leaf?: boolean;
}) {
  if (props.leaf) {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M4 1h5l4 4v10H4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M9 1v4h4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d={props.open ? "M1 4h6l1.5 2H15l-2 8H2z" : "M1 3h6l1.5 2H15v9H1z"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function Chevron() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
      <path
        d="M4 2l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function Card(props: {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <section className={`card ${props.className ?? ""}`} id={props.id}>
      <h2>{props.title}</h2>
      <p>{props.description}</p>
      {props.children}
    </section>
  );
}

function VerticalDemo() {
  const [query, setQuery] = useState("");
  const controller = useRef<TreeController<Node> | null>(null);
  const row = (item: TreeRow<Node>) => (
    <TreeItem row={item} key={String(item.id)}>
      <TreeItemToggle />
      <TreeItemLabel>{item.item.name}</TreeItemLabel>
    </TreeItem>
  );
  return (
    <Card
      id="demo-vertical"
      title="Vertical tree"
      description="Document outline with Vietnamese-aware filtering."
    >
      <div className="toolbar">
        <input
          id="vertical-filter"
          type="search"
          placeholder="Filter (try “bao”)"
          aria-label="Filter documents"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            controller.current?.setFilterQuery(event.target.value);
          }}
        />
        <button type="button" onClick={() => controller.current?.expandAll()}>
          Expand all
        </button>
        <button type="button" onClick={() => controller.current?.collapseAll()}>
          Collapse all
        </button>
        {query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              controller.current?.setFilterQuery("");
            }}
          >
            Clear
          </button>
        ) : null}
      </div>
      <Tree<Node>
        aria-label="Documents"
        items={docs}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["reports"]}
        selectionMode="single"
        onController={(value) => {
          controller.current = value;
        }}
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
        <TreeEmpty>No matching documents</TreeEmpty>
      </Tree>
    </Card>
  );
}

function HorizontalDemo() {
  const row = (item: TreeRow<Node>) => (
    <TreeItem row={item} key={String(item.id)}>
      <TreeItemToggle />
      <TreeItemLabel>{item.item.name}</TreeItemLabel>
    </TreeItem>
  );
  return (
    <Card
      id="demo-horizontal"
      title="Horizontal tree"
      description="Architecture branching diagram; Left/Right expand and dive."
    >
      <Tree<Node>
        aria-label="Architecture"
        items={architecture}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        orientation="horizontal"
        defaultExpanded={["platform"]}
        selectionMode="single"
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
      </Tree>
    </Card>
  );
}

function FolderDemo() {
  const controller = useRef<TreeController<Node> | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(
    null,
  );
  const [status, setStatus] = useState("Ready");
  const attempts = useRef(new Map<string, number>());
  const [items, setItems] = useState<readonly Node[]>(folders);

  const row = (item: TreeRow<Node>) => (
    <TreeItem row={item} key={String(item.id)}>
      <TreeItemToggle>
        <Chevron />
      </TreeItemToggle>
      <span aria-hidden="true">
        <FolderIcon open={item.expanded} leaf={!item.hasChildren} />
      </span>
      <TreeItemLabel>{item.item.name}</TreeItemLabel>
      {item.renaming ? (
        <>
          <TreeItemRenameInput />
          <TreeItemRenameError />
        </>
      ) : null}
    </TreeItem>
  );

  return (
    <Card
      id="demo-folders"
      title="Folder structure"
      description="Lazy cloud drives with retry, F2 rename and a context menu."
    >
      <div className="toolbar">
        <button
          type="button"
          onClick={() => {
            const focused = controller.current?.getFocusedId();
            if (focused === undefined || focused === null) return;
            controller.current?.startRename(focused);
          }}
        >
          Rename (F2)
        </button>
        <span className="hint" aria-live="polite">
          {status}
        </span>
      </div>
      <div className="tree-folders">
        <Tree<Node>
          aria-label="Folders"
          items={items}
          getId={(item) => item.id}
          getTextValue={(item) => item.name}
          getChildren={(item) =>
            item.lazy === true ? null : (item.children ?? [])
          }
          defaultExpanded={["src"]}
          selectionMode="single"
          keyboardMove
          validateName={(name) =>
            name.trim().length === 0 ? "A name is required" : null
          }
          onRename={(id, name) => {
            const node = controller.current?.getItem(id);
            if (node === undefined || node === null) return false;
            setItems((current) => updateName(current, id, name));
            setStatus(`Renamed to ${name}`);
            return true;
          }}
          loadChildren={async (id) => {
            await new Promise((resolve) => setTimeout(resolve, 300));
            const count = attempts.current.get(String(id)) ?? 0;
            attempts.current.set(String(id), count + 1);
            if (count === 0) throw new Error("Network unavailable");
            return [
              { id: "drive-a", name: "Drive A" },
              { id: "drive-b", name: "Drive B" },
            ];
          }}
          onLoadError={() =>
            setStatus("Cloud load failed — expand again to retry")
          }
          onContextMenu={(event) => {
            setMenu({
              x: event.clientX,
              y: event.clientY,
              id: String(event.id),
            });
          }}
          onController={(value) => {
            controller.current = value;
          }}
          renderRow={row}
        >
          <TreeItems>{row}</TreeItems>
          <TreeEmpty>No folders</TreeEmpty>
        </Tree>
        {menu !== null ? (
          <div
            className="menu"
            role="menu"
            style={{ left: menu.x, top: menu.y }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                controller.current?.startRename(menu.id);
                setMenu(null);
              }}
            >
              Rename
            </button>
            <button type="button" role="menuitem" onClick={() => setMenu(null)}>
              New folder
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setItems((current) => removeNode(current, menu.id));
                setMenu(null);
              }}
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

function InteractiveDemo() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const [animate, setAnimate] = useState(true);
  const [checked, setChecked] = useState<readonly string[]>([]);
  const [status, setStatus] = useState(
    "Drag a row, press Ctrl/Cmd+X / V, or use the checkboxes.",
  );
  const controller = useRef<TreeController<Node> | null>(null);

  const row = (item: TreeRow<Node>) => (
    <TreeItem row={item} key={String(item.id)}>
      <TreeItemDragHandle />
      <TreeItemToggle>
        <Chevron />
      </TreeItemToggle>
      <TreeItemCheckbox />
      <TreeItemLabel>{item.item.name}</TreeItemLabel>
    </TreeItem>
  );

  return (
    <Card
      id="demo-interactive"
      className={animate ? "tree-animated" : ""}
      title="Interactive tree"
      description="Pointer drag & drop, tri-state checks, keyboard move, RTL and animated collapse."
    >
      <div className="toolbar">
        <button
          type="button"
          id="interactive-dir"
          onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}
        >
          Toggle RTL ({dir})
        </button>
        <button
          type="button"
          id="interactive-animate"
          onClick={() => setAnimate((value) => !value)}
        >
          Animation: {animate ? "on" : "off"}
        </button>
        <span className="hint" id="interactive-status">
          {status}
        </span>
      </div>
      <Tree<Node>
        key={`${dir}-${String(animate)}`}
        aria-label="Interactive tree"
        dir={dir}
        items={interactiveItems}
        getId={(item) => item.id}
        getTextValue={(item) => item.name}
        getChildren={(item) => item.children ?? []}
        defaultExpanded={["team"]}
        checkable
        draggable
        keyboardMove
        animate={animate}
        onCheckedChange={(ids) => setChecked(ids.map(String))}
        onMove={(event) => {
          setStatus(`Moved ${event.ids.length} row(s) with ${event.source}`);
          return true;
        }}
        onController={(value) => {
          controller.current = value;
        }}
        renderRow={row}
      >
        <TreeItems>{row}</TreeItems>
        <TreeEmpty>Nothing here</TreeEmpty>
      </Tree>
      <p className="readout" id="interactive-readout">
        checked: {JSON.stringify(checked)}
      </p>
    </Card>
  );
}

function updateName(
  items: readonly Node[],
  id: string,
  name: string,
): readonly Node[] {
  return items.map((item) =>
    item.id === id
      ? { ...item, name }
      : item.children === undefined
        ? item
        : { ...item, children: updateName(item.children, id, name) },
  );
}

function removeNode(items: readonly Node[], id: string): readonly Node[] {
  return items
    .filter((item) => item.id !== id)
    .map((item) =>
      item.children === undefined
        ? item
        : { ...item, children: removeNode(item.children, id) },
    );
}

export function App() {
  useEffect(() => {
    document.title = "Zealakit TreeView — showcase";
  }, []);
  return (
    <main>
      <h1>Zealakit TreeView</h1>
      <p className="lead">
        Four polished modes on one headless core: vertical, horizontal, folder
        explorer and an interactive drag-and-drop tree.
      </p>
      <div className="grid">
        <VerticalDemo />
        <HorizontalDemo />
        <FolderDemo />
        <InteractiveDemo />
      </div>
    </main>
  );
}
