import { createApp, defineComponent, h, ref } from "vue";
import type { VNode } from "vue";
import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemCheckbox,
  TreeItemLabel,
  TreeItemRenameError,
  TreeItemRenameInput,
  TreeItemStatus,
  TreeItemToggle,
  TreeItems,
} from "@zealakit/treeview-vue";
import type { TreeKey, TreeRow } from "@zealakit/treeview-vue";
import "./styles.css";

type Folder = {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly Folder[];
  readonly lazy?: boolean;
};

type Permission = {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly Permission[];
};

type NavItem = {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly NavItem[];
};

const initialFolders: readonly Folder[] = [
  {
    id: "docs",
    name: "Documents",
    children: [
      { id: "resume", name: "Resume.pdf" },
      { id: "notes", name: "Notes.md" },
    ],
  },
  { id: "photos", name: "Photos", lazy: true },
  {
    id: "music",
    name: "Music",
    children: [{ id: "jazz", name: "Jazz" }],
  },
];

const initialPermissions: readonly Permission[] = [
  {
    id: "read",
    name: "Read",
    children: [
      { id: "read-posts", name: "Read posts" },
      { id: "read-comments", name: "Read comments" },
    ],
  },
  {
    id: "write",
    name: "Write",
    children: [
      { id: "write-posts", name: "Write posts" },
      { id: "write-comments", name: "Write comments" },
    ],
  },
  { id: "admin", name: "Admin" },
];

const navItems: readonly NavItem[] = [
  { id: "home", name: "Home" },
  {
    id: "workspace",
    name: "Workspace",
    children: [
      { id: "projects", name: "Projects" },
      { id: "teams", name: "Teams" },
    ],
  },
  { id: "settings", name: "Settings" },
];

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const renameFolder = (
  items: readonly Folder[],
  id: string,
  name: string,
): readonly Folder[] =>
  items.map((item) =>
    item.id === id
      ? { ...item, name }
      : {
          ...item,
          ...(item.children === undefined
            ? {}
            : { children: renameFolder(item.children, id, name) }),
        },
  );

const rowSlot = (nodes: readonly VNode[]) => ({ default: () => nodes });

const FolderDemo = defineComponent({
  name: "FolderDemo",
  setup() {
    const folders = ref<readonly Folder[]>(initialFolders);
    const selected = ref("Nothing selected");
    const menu = ref("Right-click a row to emit the context-menu event.");

    const renderRow = (row: TreeRow<Folder>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        rowSlot([
          h(TreeItemToggle),
          row.renaming
            ? h(TreeItemRenameInput)
            : h(TreeItemLabel, null, { default: () => row.item.name }),
          h(TreeItemRenameError),
          h(TreeItemStatus, null, {
            default: () => (row.item.lazy === true ? "remote" : ""),
          }),
        ]),
      );

    return () =>
      h("section", { class: "demo" }, [
        h("h2", null, "Folder tree"),
        h("p", { class: "hint" }, "Single selection, lazy loading, F2 rename."),
        h(
          Tree,
          {
            items: folders.value,
            getId: (item: Folder) => item.id,
            getTextValue: (item: Folder) => item.name,
            getChildren: (item: Folder) =>
              item.lazy === true ? null : (item.children ?? []),
            defaultExpanded: ["docs"],
            selectionMode: "single",
            onSelectedChange: (ids: readonly TreeKey[]) => {
              selected.value =
                ids.length === 0 ? "Nothing selected" : String(ids[0]);
            },
            onRename: (id: TreeKey, name: string) => {
              folders.value = renameFolder(folders.value, String(id), name);
              return true;
            },
            loadChildren: async () => {
              await delay(400);
              return [
                { id: "holiday", name: "Holiday.jpg" },
                { id: "selfie", name: "Selfie.jpg" },
              ];
            },
            onContextMenu: (event) => {
              menu.value = `Context menu: ${String(event.id)} at ${event.clientX},${event.clientY}`;
            },
            "aria-label": "Folders",
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  renderRow(row as TreeRow<Folder>),
              }),
              h(TreeEmpty, null, { default: () => "No folders yet." }),
            ],
          },
        ),
        h("p", { class: "status" }, `Selected: ${selected.value}`),
        h("p", { class: "status" }, menu.value),
      ]);
  },
});

const PermissionDemo = defineComponent({
  name: "PermissionDemo",
  setup() {
    const output = ref("read-posts");

    const renderRow = (row: TreeRow<Permission>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        rowSlot([
          h(TreeItemToggle),
          h(TreeItemCheckbox),
          h(TreeItemLabel, null, { default: () => row.item.name }),
        ]),
      );

    return () =>
      h("section", { class: "demo" }, [
        h("h2", null, "Permission tree"),
        h("p", { class: "hint" }, "Tri-state checks: all, leaves and parents."),
        h(
          Tree,
          {
            items: initialPermissions,
            getId: (item: Permission) => item.id,
            getTextValue: (item: Permission) => item.name,
            getChildren: (item: Permission) => item.children ?? [],
            defaultExpanded: ["read", "write"],
            checkable: true,
            defaultChecked: ["read-posts"],
            onCheckedChange: (ids: readonly TreeKey[]) => {
              output.value =
                ids.length === 0 ? "(none)" : ids.map(String).join(", ");
            },
            "aria-label": "Permissions",
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  renderRow(row as TreeRow<Permission>),
              }),
              h(TreeEmpty, null, { default: () => "No permissions." }),
            ],
          },
        ),
        h("p", { class: "status" }, `Checked: ${output.value}`),
      ]);
  },
});

const NavigationDemo = defineComponent({
  name: "NavigationDemo",
  setup() {
    const current = ref("home");

    const renderRow = (row: TreeRow<NavItem>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        rowSlot([
          h(TreeItemToggle),
          h(TreeItemLabel, null, { default: () => row.item.name }),
        ]),
      );

    return () =>
      h("section", { class: "demo sidebar" }, [
        h("h2", null, "Navigation sidebar"),
        h(
          "p",
          { class: "hint" },
          "Single-select navigation tree with a route.",
        ),
        h(
          Tree,
          {
            items: navItems,
            getId: (item: NavItem) => item.id,
            getTextValue: (item: NavItem) => item.name,
            getChildren: (item: NavItem) => item.children ?? [],
            defaultExpanded: ["workspace"],
            defaultSelected: ["home"],
            selectionMode: "single",
            onSelectedChange: (ids: readonly TreeKey[]) => {
              current.value = ids.length === 0 ? "(none)" : String(ids[0]);
            },
            "aria-label": "Navigation",
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  renderRow(row as TreeRow<NavItem>),
              }),
              h(TreeEmpty, null, { default: () => "No destinations." }),
            ],
          },
        ),
        h("p", { class: "status" }, `Route: /${current.value}`),
      ]);
  },
});

const App = defineComponent({
  name: "App",
  setup() {
    return () =>
      h("main", { class: "layout" }, [
        h("header", null, [
          h("h1", null, "Zealakit TreeView"),
          h(
            "p",
            { class: "hint" },
            "Vue adapter built with defineComponent and h(): no .vue SFCs.",
          ),
        ]),
        h(FolderDemo),
        h(PermissionDemo),
        h(NavigationDemo),
      ]);
  },
});

createApp(App).mount("#app");
