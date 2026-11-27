import { createTree } from "@zealakit/treeview-vanilla";
import type {
  TreeContextMenuEvent,
  TreeKey,
  TreeRow,
} from "@zealakit/treeview-vanilla";
import "./styles.css";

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
  { id: "cloud", name: "Cloud Drives", lazy: true },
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

const requireElement = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (element === null) throw new Error(`Missing ${selector}`);
  return element;
};

const svg = (paths: readonly string[], size = 14): SVGSVGElement => {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("width", String(size));
  icon.setAttribute("height", String(size));
  icon.setAttribute("viewBox", "0 0 16 16");
  icon.setAttribute("aria-hidden", "true");
  for (const d of paths) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.2");
    icon.append(path);
  }
  return icon;
};

const chevron = () => svg(["M6 3l4 5-4 5"], 10);
const folderIcon = (open: boolean) =>
  svg([open ? "M1 4h6l1.5 2H15l-2 8H2z" : "M1 3h6l1.5 2H15v9H1z"]);

const labelPart = (
  row: TreeRow<Node>,
  ctx: {
    part: (
      name:
        | "indent"
        | "toggle"
        | "checkbox"
        | "label"
        | "status"
        | "action"
        | "rename-input"
        | "rename-error"
        | "drag-handle",
      element: HTMLElement,
    ) => void;
  },
): void => {
  const label = document.createElement("span");
  label.textContent = row.item.name;
  label.dataset.label = String(row.id);
  ctx.part("label", label);
};

const simpleRow = (
  row: TreeRow<Node>,
  element: HTMLElement,
  ctx: Parameters<typeof labelPart>[1],
): void => {
  const toggle = document.createElement("span");
  if (row.hasChildren) toggle.append(chevron());
  element.append(toggle);
  ctx.part("toggle", toggle);
  const label = document.createElement("span");
  label.textContent = row.item.name;
  label.dataset.label = String(row.id);
  element.append(label);
  ctx.part("label", label);
};

const updateName = (
  items: readonly Node[],
  id: string,
  name: string,
): readonly Node[] =>
  items.map((item) =>
    item.id === id
      ? { ...item, name }
      : item.children === undefined
        ? item
        : { ...item, children: updateName(item.children, id, name) },
  );

// ---------------------------------------------------------------- vertical
const verticalRoot = requireElement("#vertical-tree");
const vertical = createTree<Node>(verticalRoot, {
  items: docs,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["reports"],
  selectionMode: "single",
  renderRow: simpleRow,
});
const verticalFilter =
  document.querySelector<HTMLInputElement>("#vertical-filter");
verticalFilter?.addEventListener("input", () => {
  vertical.controller.setFilterQuery(verticalFilter.value);
});
requireElement("#vertical-expand").addEventListener("click", () => {
  vertical.controller.expandAll();
});
requireElement("#vertical-collapse").addEventListener("click", () => {
  vertical.controller.collapseAll();
});

// -------------------------------------------------------------- horizontal
createTree<Node>(requireElement("#horizontal-tree"), {
  items: architecture,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  orientation: "horizontal",
  defaultExpanded: ["platform"],
  selectionMode: "single",
  renderRow: (row, element, ctx) => {
    const toggle = document.createElement("span");
    if (row.hasChildren) toggle.append(chevron());
    element.append(toggle);
    ctx.part("toggle", toggle);
    const label = document.createElement("span");
    label.textContent = row.item.name;
    label.dataset.label = String(row.id);
    element.append(label);
    ctx.part("label", label);
  },
});

// ----------------------------------------------------------------- folders
const folderRoot = requireElement("#folder-tree");
const menu = requireElement("#folder-menu");
const status = requireElement("#folder-status");
const attempts = new Map<string, number>();
let folderItems: readonly Node[] = folders;
let selectedMenuId: TreeKey | null = null;

const renderFolderRow = (
  row: TreeRow<Node>,
  element: HTMLElement,
  ctx: Parameters<typeof labelPart>[1],
): void => {
  const toggle = document.createElement("span");
  if (row.hasChildren) toggle.append(chevron());
  element.append(toggle);
  ctx.part("toggle", toggle);
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.append(folderIcon(row.expanded));
  element.append(icon);
  const label = document.createElement("span");
  label.textContent = row.item.name;
  label.dataset.label = String(row.id);
  element.append(label);
  ctx.part("label", label);
  if (row.renaming) {
    const input = document.createElement("input");
    input.type = "text";
    element.append(input);
    ctx.part("rename-input", input);
    const error = document.createElement("span");
    element.append(error);
    ctx.part("rename-error", error);
  }
};

const foldersTree = createTree<Node>(folderRoot, {
  items: folderItems,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
  defaultExpanded: ["src"],
  selectionMode: "single",
  keyboardMove: true,
  validateName: (name) =>
    name.trim().length === 0 ? "A name is required" : null,
  onRename: (id, name) => {
    folderItems = updateName(folderItems, String(id), name);
    foldersTree.controller.setItems(folderItems);
    status.textContent = `Renamed to ${name}`;
    return true;
  },
  loadChildren: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const count = attempts.get(String(id)) ?? 0;
    attempts.set(String(id), count + 1);
    if (count === 0) throw new Error("Network unavailable");
    return [
      { id: "drive-a", name: "Drive A" },
      { id: "drive-b", name: "Drive B" },
    ];
  },
  onLoadError: () => {
    status.textContent = "Cloud load failed — expand again to retry";
  },
  onContextMenu: (event: TreeContextMenuEvent) => {
    selectedMenuId = event.id;
    menu.hidden = false;
    menu.style.left = `${event.clientX}px`;
    menu.style.top = `${event.clientY}px`;
  },
  renderRow: renderFolderRow,
});

requireElement("#folder-rename").addEventListener("click", () => {
  const focused = foldersTree.controller.getFocusedId();
  if (focused !== null) foldersTree.controller.startRename(focused);
});

const hideMenu = (): void => {
  menu.hidden = true;
  selectedMenuId = null;
};
for (const button of menu.querySelectorAll<HTMLButtonElement>("button")) {
  button.addEventListener("click", () => {
    const id = selectedMenuId;
    const action = button.dataset.action;
    if (id !== null && action === "rename")
      foldersTree.controller.startRename(id);
    if (id !== null && action === "delete") {
      folderItems = removeNode(folderItems, String(id));
      foldersTree.controller.setItems(folderItems);
      status.textContent = "Deleted";
    }
    hideMenu();
  });
}
document.addEventListener("pointerdown", (event) => {
  if (event.target instanceof Node && !menu.contains(event.target)) hideMenu();
});

function removeNode(items: readonly Node[], id: string): readonly Node[] {
  return items
    .filter((item) => item.id !== id)
    .map((item) =>
      item.children === undefined
        ? item
        : { ...item, children: removeNode(item.children, id) },
    );
}

// ------------------------------------------------------------- interactive
const interactiveRoot = requireElement("#interactive-tree");
createTree<Node>(interactiveRoot, {
  items: interactiveItems,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["team"],
  checkable: true,
  draggable: true,
  keyboardMove: true,
  animate: true,
  dir: "auto",
  renderRow: (row, element, ctx) => {
    const handle = document.createElement("span");
    handle.textContent = "⠿";
    element.append(handle);
    ctx.part("drag-handle", handle);
    const toggle = document.createElement("span");
    if (row.hasChildren) toggle.append(chevron());
    element.append(toggle);
    ctx.part("toggle", toggle);
    const checkbox = document.createElement("span");
    checkbox.textContent =
      row.checked === "checked"
        ? "✓"
        : row.checked === "indeterminate"
          ? "–"
          : "";
    element.append(checkbox);
    ctx.part("checkbox", checkbox);
    const label = document.createElement("span");
    label.textContent = row.item.name;
    label.dataset.label = String(row.id);
    element.append(label);
    ctx.part("label", label);
  },
  onCheckedChange: (ids) => {
    requireElement("#interactive-readout").textContent =
      `checked: ${JSON.stringify(ids.map(String))}`;
  },
  onMove: (event) => {
    requireElement("#interactive-status").textContent =
      `Moved ${event.ids.length} row(s) with ${event.source}`;
    return true;
  },
});
const interactiveSection = requireElement("#demo-interactive");
const dirButton = requireElement("#interactive-dir");
dirButton.addEventListener("click", () => {
  const next = interactiveRoot.getAttribute("dir") === "rtl" ? "ltr" : "rtl";
  interactiveRoot.setAttribute("dir", next);
  dirButton.textContent = `Toggle RTL (${next})`;
});
const animateButton = requireElement("#interactive-animate");
animateButton.addEventListener("click", () => {
  const on = !interactiveSection.classList.contains("tree-animated");
  interactiveSection.classList.toggle("tree-animated", on);
  animateButton.textContent = `Animation: ${on ? "on" : "off"}`;
});
