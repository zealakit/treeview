import { createApp, defineComponent, h, onMounted, ref, shallowRef } from "vue";
import type { VNode, VNodeChild } from "vue";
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
} from "@zealakit/treeview-vue";
import type {
  TreeContextMenuEvent,
  TreeController,
  TreeKey,
  TreeProps,
  TreeRow,
} from "@zealakit/treeview-vue";
import "./styles.css";

type Node = {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly Node[];
  readonly lazy?: boolean;
};

// The adapter exports `Tree` with unknown item props, so give the example a
// locally typed view of the same runtime component.
type TypedTreeComponent = new () => { readonly $props: TreeProps<Node> };
const TypedTree = Tree as unknown as TypedTreeComponent;

type MoveEvent = {
  readonly ids: readonly TreeKey[];
  readonly source: "pointer" | "keyboard";
};

const docs: readonly Node[] = [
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

const architecture: readonly Node[] = [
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

const initialFolders: readonly Node[] = [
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

const interactiveItems: readonly Node[] = [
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

const Chevron = defineComponent({
  name: "Chevron",
  setup() {
    return () =>
      h(
        "svg",
        { width: 10, height: 10, viewBox: "0 0 12 12", "aria-hidden": "true" },
        [
          h("path", {
            d: "M4 2l4 4-4 4",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.6",
          }),
        ],
      );
  },
});

const FolderIcon = defineComponent({
  name: "FolderIcon",
  props: {
    open: { type: Boolean, default: false },
    leaf: { type: Boolean, default: false },
  },
  setup(props) {
    return () => {
      if (props.leaf) {
        return h(
          "svg",
          {
            width: 14,
            height: 14,
            viewBox: "0 0 16 16",
            "aria-hidden": "true",
          },
          [
            h("path", {
              d: "M4 1h5l4 4v10H4z",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.2",
            }),
            h("path", {
              d: "M9 1v4h4",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "1.2",
            }),
          ],
        );
      }
      return h(
        "svg",
        { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": "true" },
        [
          h("path", {
            d: props.open ? "M1 4h6l1.5 2H15l-2 8H2z" : "M1 3h6l1.5 2H15v9H1z",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.2",
          }),
        ],
      );
    };
  },
});

type CardProps = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly className?: string;
};

function card(props: CardProps, children: readonly VNodeChild[]): VNode {
  return h(
    "section",
    { class: `card ${props.className ?? ""}`, id: props.id },
    [h("h2", null, props.title), h("p", null, props.description), ...children],
  );
}

function rowSlot<T>(renderRow: (row: TreeRow<T>) => VNode) {
  return {
    default: ({ row }: { row: TreeRow<unknown> }): VNode =>
      renderRow(row as TreeRow<T>),
  };
}

function setControllerOptions<T>(
  controller: TreeController<T>,
  options: { readonly orientation?: "horizontal"; readonly animate?: boolean },
): void {
  // The Vue adapter's `treeProps` surface does not forward `orientation` or
  // `animate` yet, so mirror the React options directly on the controller and
  // bump its subscribers to re-render with the new orientation.
  Object.assign(controller, options);
  controller.clearDragState();
}

const VerticalDemo = defineComponent({
  name: "VerticalDemo",
  setup() {
    const query = ref("");
    const controller = shallowRef<TreeController<Node> | null>(null);

    const renderRow = (row: TreeRow<Node>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        {
          default: () => [
            h(TreeItemToggle),
            h(TreeItemLabel, null, { default: () => row.item.name }),
          ],
        },
      );

    return () =>
      card(
        {
          id: "demo-vertical",
          title: "Vertical tree",
          description: "Document outline with Vietnamese-aware filtering.",
        },
        [
          h("div", { class: "toolbar" }, [
            h("input", {
              id: "vertical-filter",
              type: "search",
              placeholder: "Filter (try “bao”)",
              "aria-label": "Filter documents",
              value: query.value,
              onInput: (event: Event) => {
                const target = event.target;
                if (!(target instanceof HTMLInputElement)) return;
                query.value = target.value;
                controller.value?.setFilterQuery(target.value);
              },
            }),
            h(
              "button",
              {
                type: "button",
                onClick: () => controller.value?.expandAll(),
              },
              "Expand all",
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => controller.value?.collapseAll(),
              },
              "Collapse all",
            ),
            query.value.length > 0
              ? h(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      query.value = "";
                      controller.value?.setFilterQuery("");
                    },
                  },
                  "Clear",
                )
              : null,
          ]),
          h(
            TypedTree,
            {
              "aria-label": "Documents",
              items: docs,
              getId: (item: Node) => item.id,
              getTextValue: (item: Node) => item.name,
              getChildren: (item: Node) => item.children ?? [],
              defaultExpanded: ["reports"],
              selectionMode: "single",
              onController: (value: TreeController<Node>) => {
                controller.value = value;
              },
            },
            {
              default: () => [
                h(TreeItems, null, rowSlot(renderRow)),
                h(TreeEmpty, null, {
                  default: () => "No matching documents",
                }),
              ],
            },
          ),
        ],
      );
  },
});

const HorizontalDemo = defineComponent({
  name: "HorizontalDemo",
  setup() {
    const renderRow = (row: TreeRow<Node>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        {
          default: () => [
            h(TreeItemToggle),
            h(TreeItemLabel, null, { default: () => row.item.name }),
          ],
        },
      );

    return () =>
      card(
        {
          id: "demo-horizontal",
          title: "Horizontal tree",
          description:
            "Architecture branching diagram; Left/Right expand and dive.",
        },
        [
          h(
            TypedTree,
            {
              "aria-label": "Architecture",
              items: architecture,
              getId: (item: Node) => item.id,
              getTextValue: (item: Node) => item.name,
              getChildren: (item: Node) => item.children ?? [],
              defaultExpanded: ["platform"],
              selectionMode: "single",
              onController: (value: TreeController<Node>) => {
                setControllerOptions(value, { orientation: "horizontal" });
              },
            },
            {
              default: () => [h(TreeItems, null, rowSlot(renderRow))],
            },
          ),
        ],
      );
  },
});

const FolderDemo = defineComponent({
  name: "FolderDemo",
  setup() {
    const controller = shallowRef<TreeController<Node> | null>(null);
    const menu = ref<{
      readonly x: number;
      readonly y: number;
      readonly id: string;
    } | null>(null);
    const status = ref("Ready");
    const attempts = new Map<string, number>();
    const items = ref<readonly Node[]>(initialFolders);

    const renderRow = (row: TreeRow<Node>): VNode => {
      const children: VNodeChild[] = [
        h(TreeItemToggle, null, { default: () => h(Chevron) }),
        h("span", { "aria-hidden": "true" }, [
          h(FolderIcon, { open: row.expanded, leaf: !row.hasChildren }),
        ]),
        h(TreeItemLabel, null, { default: () => row.item.name }),
      ];
      if (row.renaming) {
        children.push(h(TreeItemRenameInput), h(TreeItemRenameError));
      }
      return h(
        TreeItem,
        { row, key: String(row.id) },
        { default: () => children },
      );
    };

    return () =>
      card(
        {
          id: "demo-folders",
          title: "Folder structure",
          description:
            "Lazy cloud drives with retry, F2 rename and a context menu.",
        },
        [
          h("div", { class: "toolbar" }, [
            h(
              "button",
              {
                type: "button",
                onClick: () => {
                  const focused = controller.value?.getFocusedId();
                  if (focused === undefined || focused === null) return;
                  controller.value?.startRename(focused);
                },
              },
              "Rename (F2)",
            ),
            h("span", { class: "hint", "aria-live": "polite" }, status.value),
          ]),
          h("div", { class: "tree-folders" }, [
            h(
              TypedTree,
              {
                "aria-label": "Folders",
                items: items.value,
                getId: (item: Node) => item.id,
                getTextValue: (item: Node) => item.name,
                getChildren: (item: Node) =>
                  item.lazy === true ? null : (item.children ?? []),
                defaultExpanded: ["src"],
                selectionMode: "single",
                keyboardMove: true,
                validateName: (name: string) =>
                  name.trim().length === 0 ? "A name is required" : null,
                onRename: (id: TreeKey, name: string) => {
                  const node = controller.value?.getItem(id);
                  if (node === undefined || node === null) return false;
                  items.value = updateName(items.value, String(id), name);
                  status.value = `Renamed to ${name}`;
                  return true;
                },
                loadChildren: async (id: TreeKey) => {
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
                  status.value = "Cloud load failed — expand again to retry";
                },
                onContextMenu: (event: TreeContextMenuEvent) => {
                  menu.value = {
                    x: event.clientX,
                    y: event.clientY,
                    id: String(event.id),
                  };
                },
                onController: (value: TreeController<Node>) => {
                  controller.value = value;
                },
              },
              {
                default: () => [
                  h(TreeItems, null, rowSlot(renderRow)),
                  h(TreeEmpty, null, { default: () => "No folders" }),
                ],
              },
            ),
            menu.value !== null
              ? h(
                  "div",
                  {
                    class: "menu",
                    role: "menu",
                    style: {
                      left: `${menu.value.x}px`,
                      top: `${menu.value.y}px`,
                    },
                  },
                  [
                    h(
                      "button",
                      {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          const current = menu.value;
                          menu.value = null;
                          if (current === null) return;
                          controller.value?.startRename(current.id);
                        },
                      },
                      "Rename",
                    ),
                    h(
                      "button",
                      {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          menu.value = null;
                        },
                      },
                      "New folder",
                    ),
                    h(
                      "button",
                      {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          const current = menu.value;
                          menu.value = null;
                          if (current === null) return;
                          items.value = removeNode(items.value, current.id);
                        },
                      },
                      "Delete",
                    ),
                  ],
                )
              : null,
          ]),
        ],
      );
  },
});

const InteractiveDemo = defineComponent({
  name: "InteractiveDemo",
  setup() {
    const dir = ref<"ltr" | "rtl">("ltr");
    const animate = ref(true);
    const checked = ref<readonly string[]>([]);
    const status = ref(
      "Drag a row, press Ctrl/Cmd+X / V, or use the checkboxes.",
    );
    const controller = shallowRef<TreeController<Node> | null>(null);

    const renderRow = (row: TreeRow<Node>): VNode =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        {
          default: () => [
            h(TreeItemDragHandle),
            h(TreeItemToggle, null, { default: () => h(Chevron) }),
            h(TreeItemCheckbox),
            h(TreeItemLabel, null, { default: () => row.item.name }),
          ],
        },
      );

    return () =>
      card(
        {
          id: "demo-interactive",
          className: animate.value ? "tree-animated" : "",
          title: "Interactive tree",
          description:
            "Pointer drag & drop, tri-state checks, keyboard move, RTL and animated collapse.",
        },
        [
          h("div", { class: "toolbar" }, [
            h(
              "button",
              {
                type: "button",
                id: "interactive-dir",
                onClick: () => {
                  dir.value = dir.value === "ltr" ? "rtl" : "ltr";
                },
              },
              `Toggle RTL (${dir.value})`,
            ),
            h(
              "button",
              {
                type: "button",
                id: "interactive-animate",
                onClick: () => {
                  animate.value = !animate.value;
                },
              },
              `Animation: ${animate.value ? "on" : "off"}`,
            ),
            h(
              "span",
              { class: "hint", id: "interactive-status" },
              status.value,
            ),
          ]),
          h(
            TypedTree,
            {
              key: `${dir.value}-${String(animate.value)}`,
              "aria-label": "Interactive tree",
              dir: dir.value,
              items: interactiveItems,
              getId: (item: Node) => item.id,
              getTextValue: (item: Node) => item.name,
              getChildren: (item: Node) => item.children ?? [],
              defaultExpanded: ["team"],
              checkable: true,
              draggable: true,
              keyboardMove: true,
              onCheckedChange: (ids: readonly TreeKey[]) => {
                checked.value = ids.map(String);
              },
              onMove: (event: MoveEvent) => {
                status.value = `Moved ${event.ids.length} row(s) with ${event.source}`;
                return true;
              },
              onController: (value: TreeController<Node>) => {
                controller.value = value;
                setControllerOptions(value, { animate: animate.value });
              },
            },
            {
              default: () => [
                h(TreeItems, null, rowSlot(renderRow)),
                h(TreeEmpty, null, { default: () => "Nothing here" }),
              ],
            },
          ),
          h(
            "p",
            { class: "readout", id: "interactive-readout" },
            `checked: ${JSON.stringify(checked.value)}`,
          ),
        ],
      );
  },
});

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

const App = defineComponent({
  name: "App",
  setup() {
    onMounted(() => {
      document.title = "Zealakit TreeView — showcase";
    });

    return () =>
      h("main", null, [
        h("h1", null, "Zealakit TreeView"),
        h(
          "p",
          { class: "lead" },
          "Four polished modes on one headless core: vertical, horizontal, folder explorer and an interactive drag-and-drop tree.",
        ),
        h("div", { class: "grid" }, [
          h(VerticalDemo),
          h(HorizontalDemo),
          h(FolderDemo),
          h(InteractiveDemo),
        ]),
      ]);
  },
});

createApp(App).mount("#app");
