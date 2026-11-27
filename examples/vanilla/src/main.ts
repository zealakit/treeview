import { createTree } from "@zealakit/treeview-vanilla";

const requireElement = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (element === null) throw new Error(`Missing ${selector}`);
  return element;
};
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

const folderRoot: Node[] = [
  {
    id: "docs",
    name: "Documents",
    children: [
      { id: "docs-report", name: "report.pdf" },
      { id: "docs-notes", name: "notes.md" },
      { id: "bao", name: "Báo cáo" },
      { id: "don", name: "Đơn" },
    ],
  },
  {
    id: "media",
    name: "Media",
    children: [
      { id: "media-photos", name: "Photos", children: [] },
      { id: "media-video", name: "Video", lazy: true },
      { id: "retry", name: "Retry me", lazy: true },
    ],
  },
  { id: "archive", name: "Archive" },
];

const retryAttempts = new Map<string, number>();
const folderStatus = document.querySelector<HTMLElement>("#folder-status");
const menuLog = document.querySelector<HTMLElement>("#menu-log");

const rowContent = (row: TreeRow<Node>, element: HTMLElement): void => {
  const toggle = document.createElement("span");
  toggle.textContent = row.hasChildren ? (row.expanded ? "▾" : "▸") : " ";
  element.append(toggle);
  const label = document.createElement("span");
  label.textContent = row.item.name;
  element.append(label);
};

const log = (message: string): void => {
  if (folderStatus !== null) folderStatus.textContent = message;
};

const folders = createTree<Node>(requireElement("#folders"), {
  items: folderRoot,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => (item.lazy === true ? null : (item.children ?? [])),
  defaultExpanded: ["docs"],
  selectionMode: "multiple",
  keyboardMove: true,
  onRename: (id, name) => {
    const node = folders.controller.model.nodes.get(id);
    if (node !== undefined) {
      folders.controller.update(id, { ...node.item, name });
      log(`Renamed to ${name}`);
    }
  },
  onMove: (event) => {
    log(`Moved ${event.ids.length} item(s), saved`);
    return true;
  },
  loadChildren: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (String(id).includes("retry")) {
      const attempts = retryAttempts.get(String(id)) ?? 0;
      retryAttempts.set(String(id), attempts + 1);
      if (attempts === 0) throw new Error("Network unavailable");
    }
    return [
      { id: `${String(id)}-clip`, name: "clip.mp4" },
      { id: `${String(id)}-raw`, name: "raw.mov" },
    ];
  },
  announce: (message) => log(message),
  onContextMenu: (event: TreeContextMenuEvent) => {
    if (menuLog !== null) {
      menuLog.textContent = `Context menu: ${String(event.id)} at ${event.clientX},${event.clientY} (${event.pointerType})`;
      menuLog.dataset.menuId = String(event.id);
      menuLog.dataset.menuType = event.pointerType;
      menuLog.dataset.menuCount = String(
        Number(menuLog.dataset.menuCount ?? "0") + 1,
      );
    }
  },
  renderRow: (row, element, ctx) => {
    rowContent(row, element);
    const toggle = element.firstElementChild;
    if (toggle instanceof HTMLElement) ctx.part("toggle", toggle);
    const label = element.lastElementChild;
    if (label instanceof HTMLElement) {
      label.dataset.label = String(row.id);
      ctx.part("label", label);
    }
  },
});

const permissionRoot: Node[] = [
  {
    id: "content",
    name: "Content",
    children: [
      { id: "content-view", name: "View" },
      { id: "content-edit", name: "Edit" },
      { id: "content-delete", name: "Delete", children: [] },
    ],
  },
  {
    id: "admin",
    name: "Administration",
    children: [
      { id: "admin-users", name: "Users" },
      { id: "admin-billing", name: "Billing" },
    ],
  },
];

const output = document.querySelector<HTMLElement>("#permission-output");
const permissions = createTree<Node>(requireElement("#permissions"), {
  items: permissionRoot,
  getId: (item) => item.id,
  getTextValue: (item) => item.name,
  getChildren: (item) => item.children ?? [],
  defaultExpanded: ["content", "admin"],
  checkable: { strategy: "all" },
  defaultChecked: ["content-view"],
  onCheckedChange: (ids) => {
    if (output !== null) {
      output.textContent = `all: ${JSON.stringify(ids)}\nleaves: ${JSON.stringify(
        permissions.controller.getCheckedIds("leaves"),
      )}\nparents: ${JSON.stringify(permissions.controller.getCheckedIds("parents"))}`;
    }
  },
  renderRow: (row, element, ctx) => {
    const checkbox = document.createElement("span");
    checkbox.textContent =
      row.checked === "checked"
        ? "☑"
        : row.checked === "indeterminate"
          ? "◪"
          : "☐";
    element.append(checkbox);
    ctx.part("checkbox", checkbox);
    const label = document.createElement("span");
    label.textContent = row.item.name;
    label.dataset.label = String(row.id);
    element.append(label);
    ctx.part("label", label);
  },
});

const focusFirst = (id: TreeKey): void => {
  void folders.scrollToNode(id, { focus: true, align: "start" });
};

focusFirst("docs-report");
void permissions.controller;
