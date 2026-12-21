import {
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  watch,
} from "vue";
import type { PropType } from "vue";
import {
  attachContextMenu,
  attachTreeDrag,
  attachTreeInteractions,
  getTreeAriaProps,
} from "@zealakit/treeview";
import type {
  TreeContextMenuEvent,
  TreeController,
  TreeDragConfig,
  TreeInteractionHandle,
  TreeKey,
  TreeOptions,
} from "@zealakit/treeview";
import { TreeContextKey } from "./tree-context.js";
import type { TreeContextValue } from "./tree-context.js";
import { useTree } from "./use-tree.js";

type Item = unknown;
type Ids = readonly TreeKey[];

const treeProps = {
  items: {
    type: Array as PropType<readonly Item[]>,
    required: true as const,
  },
  getId: {
    type: Function as PropType<(item: Item) => TreeKey>,
    required: true as const,
  },
  getParentId: {
    type: Function as PropType<(item: Item) => TreeKey | null>,
    default: undefined,
  },
  getChildren: {
    type: Function as PropType<
      (item: Item) => readonly Item[] | null | undefined
    >,
    default: undefined,
  },
  getTextValue: {
    type: Function as PropType<(item: Item) => string>,
    default: undefined,
  },
  hasChildren: {
    type: Function as PropType<(item: Item) => boolean>,
    default: undefined,
  },
  canHaveChildren: {
    type: Function as PropType<(item: Item) => boolean>,
    default: undefined,
  },
  isDisabled: {
    type: Function as PropType<(item: Item) => boolean>,
    default: undefined,
  },
  canDrag: {
    type: Function as PropType<(item: Item) => boolean>,
    default: undefined,
  },
  canRename: {
    type: Function as PropType<(item: Item) => boolean>,
    default: undefined,
  },
  expanded: { type: Array as PropType<Ids>, default: undefined },
  defaultExpanded: { type: Array as PropType<Ids>, default: undefined },
  onExpandedChange: {
    type: Function as PropType<(ids: Ids) => void>,
    default: undefined,
  },
  selected: { type: Array as PropType<Ids>, default: undefined },
  defaultSelected: { type: Array as PropType<Ids>, default: undefined },
  onSelectedChange: {
    type: Function as PropType<(ids: Ids) => void>,
    default: undefined,
  },
  focused: {
    type: [String, Number, Object] as PropType<TreeKey | null>,
    default: undefined,
  },
  defaultFocused: {
    type: [String, Number, Object] as PropType<TreeKey | null>,
    default: undefined,
  },
  onFocusedChange: {
    type: Function as PropType<(id: TreeKey | null) => void>,
    default: undefined,
  },
  selectionMode: {
    type: String as PropType<"none" | "single" | "multiple">,
    default: undefined,
  },
  selectionFollowsFocus: { type: Boolean, default: undefined },
  checkable: { type: [Boolean, Object], default: undefined },
  checked: { type: Array as PropType<Ids>, default: undefined },
  defaultChecked: { type: Array as PropType<Ids>, default: undefined },
  onCheckedChange: {
    type: Function as PropType<
      (
        ids: Ids,
        meta: { readonly strategy: "all" | "leaves" | "parents" },
      ) => void
    >,
    default: undefined,
  },
  loadChildren: { type: Function, default: undefined },
  loadingAnnounceDelay: { type: Number, default: undefined },
  loadConcurrency: { type: Number, default: undefined },
  onLoadError: { type: Function, default: undefined },
  maxDepth: { type: Number, default: undefined },
  onMove: { type: Function, default: undefined },
  canDrop: { type: Function, default: undefined },
  keyboardMove: { type: Boolean, default: undefined },
  keyboardReorder: { type: Boolean, default: undefined },
  onRename: { type: Function, default: undefined },
  validateName: { type: Function, default: undefined },
  messages: { type: Object, default: undefined },
  announce: { type: Function, default: undefined },
  warn: { type: Function, default: undefined },
  dir: { type: String as PropType<"ltr" | "rtl">, default: undefined },
  region: { type: [Boolean, Object], default: undefined },
  onAction: { type: Function, default: undefined },
  onController: {
    type: Function as PropType<(controller: TreeController<Item>) => void>,
    default: undefined,
  },
  onContextMenu: {
    type: Function as PropType<(event: TreeContextMenuEvent) => void>,
    default: undefined,
  },
  orientation: {
    type: String as PropType<"vertical" | "horizontal">,
    default: undefined,
  },
  animate: { type: Boolean, default: undefined },
  virtualize: {
    type: Object as PropType<{ estimateRowHeight: number; overscan?: number }>,
    default: undefined,
  },
  filterQuery: { type: String, default: undefined },
  defaultFilterQuery: { type: String, default: undefined },
  onFilterQueryChange: {
    type: Function as PropType<(query: string) => void>,
    default: undefined,
  },
  filter: {
    type: Function as PropType<(item: Item, query: string) => boolean>,
    default: undefined,
  },
  filterMode: {
    type: String as PropType<"hide" | "highlight">,
    default: undefined,
  },
  autoExpandMatched: { type: Boolean, default: undefined },
  draggable: {
    type: [Boolean, Object] as PropType<boolean | TreeDragConfig>,
    default: undefined,
  },
};

/**
 * Root provider: creates the controller, renders `role="tree"` and owns the
 * interaction layer. All row content is rendered through `<TreeItems>`.
 */
export const Tree = defineComponent({
  name: "Tree",
  inheritAttrs: false,
  props: treeProps,
  setup(props, { attrs, slots }) {
    const handle = useTree<Item>({
      ...(props as unknown as TreeOptions<Item>),
      items: () => props.items,
      expanded: () => props.expanded,
      selected: () => props.selected,
      focused: () => props.focused,
      checked: () => props.checked,
      filterQuery: () => props.filterQuery,
    });
    const { controller, treeId, version } = handle;

    const element = ref<HTMLElement | null>(null);
    const rows = new Map<TreeKey, HTMLElement>();

    const elementToId = new WeakMap<HTMLElement, TreeKey>();
    const registerRow = (id: TreeKey, row: HTMLElement | null): void => {
      if (row === null) {
        const prev = rows.get(id);
        if (prev !== undefined) elementToId.delete(prev);
        rows.delete(id);
      } else {
        rows.set(id, row);
        elementToId.set(row, id);
      }
    };
    const getRowElement = (id: TreeKey): HTMLElement | null =>
      rows.get(id) ?? null;
    const resolveId = (row: HTMLElement): TreeKey | null =>
      elementToId.get(row) ?? null;

    const context: TreeContextValue = {
      controller,
      treeId,
      version,
      renderRow: () => null,
      registerRow,
      getRowElement,
    };
    provide(TreeContextKey, context);

    let interactions: TreeInteractionHandle | null = null;
    let menuCleanup: (() => void) | null = null;
    let dragCleanup: { destroy(): void } | null = null;
    let mounted = false;

    const attachMenu = (): void => {
      const root = element.value;
      if (root === null) return;
      menuCleanup?.();
      menuCleanup = null;
      const listener = props.onContextMenu;
      if (listener === undefined) return;
      menuCleanup = attachContextMenu(root, {
        controller,
        getRowElement,
        resolveId,
        onContextMenu: listener,
      });
    };

    onMounted(() => {
      mounted = true;
      const root = element.value;
      if (root === null) return;
      if (
        !root.hasAttribute("aria-label") &&
        !root.hasAttribute("aria-labelledby")
      ) {
        console.warn(
          "TreeView: give the tree an aria-label or aria-labelledby so it has an accessible name.",
        );
      }
      interactions = attachTreeInteractions(root, {
        controller,
        getRowElement,
        resolveId,
      });
      interactions.sync();
      attachMenu();
      if (props.draggable !== undefined && props.draggable !== false) {
        dragCleanup = attachTreeDrag(root, {
          controller,
          getRowElement,
          resolveId,
          ...(props.draggable === true ? {} : { config: props.draggable }),
          getDir: () =>
            controller.dir === "rtl"
              ? "rtl"
              : controller.dir === "ltr"
                ? "ltr"
                : getComputedStyle(root).direction === "rtl"
                  ? "rtl"
                  : "ltr",
        });
      }
      props.onController?.(controller);
    });

    onUpdated(() => {
      interactions?.sync();
    });

    watch(
      () => props.onContextMenu,
      () => {
        if (mounted) attachMenu();
      },
      { flush: "post" },
    );

    onBeforeUnmount(() => {
      mounted = false;
      interactions?.destroy();
      interactions = null;
      menuCleanup?.();
      menuCleanup = null;
      dragCleanup?.destroy();
      dragCleanup = null;
    });

    return () => {
      void version.value;
      const aria = getTreeAriaProps({
        treeId,
        selectionMode: controller.selectionMode,
        checkable: controller.checkable,
      });
      return h(
        "div",
        mergeProps(attrs, {
          ref: element,
          role: "tree",
          id: treeId,
          "aria-multiselectable": aria["aria-multiselectable"],
          "aria-orientation": controller.orientation,
          "data-orientation": controller.orientation,
          dir: controller.dir === "auto" ? undefined : controller.dir,
          "data-slot": "tree",
        }),
        slots.default?.(),
      );
    };
  },
});

export type TreeProps<T = Item> = TreeOptions<T> & {
  readonly draggable?: boolean | TreeDragConfig | undefined;
  readonly onController?: ((controller: TreeController<T>) => void) | undefined;
  readonly onContextMenu?: ((event: TreeContextMenuEvent) => void) | undefined;
};
