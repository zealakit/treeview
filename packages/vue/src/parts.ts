import {
  cloneVNode,
  Comment,
  computed,
  defineComponent,
  h,
  isVNode,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  Text,
  watch,
} from "vue";
import type {
  ComponentPublicInstance,
  PropType,
  VNode,
  VNodeArrayChildren,
  VNodeChild,
} from "vue";
import { waitForExit } from "@zealakit/ui-engine/presence";
import {
  attachRenameInput,
  escapeTreeKey,
  getRowAriaProps,
  getRowDomId,
} from "@zealakit/treeview-core";
import type { TreeController, TreeRow } from "@zealakit/treeview-core";
import {
  RowContextKey,
  TreeContextKey,
  useRowRef,
  useTreeContext,
} from "./tree-context.js";
import type { TreeContextValue } from "./tree-context.js";

type Data = Record<string, unknown>;

const USER_FIRST_HANDLERS = ["onClick", "onKeyDown", "onDoubleClick"] as const;

/**
 * `asChild`: clone the single default-slot element, merging our own props.
 * Vue's merge order keeps the user's handler first; our wrapper then bails out
 * when the user called `preventDefault()` (React parity).
 */
function asChildVNode(props: Data, children: VNodeChild): VNode {
  if (!Array.isArray(children)) {
    throw new Error("TreeView: asChild needs exactly one element.");
  }
  const elements: VNode[] = [];
  for (const child of children) {
    if (isVNode(child) && child.type !== Comment && child.type !== Text) {
      elements.push(child);
    }
  }
  const child = elements[0];
  if (child === undefined || elements.length > 1) {
    throw new Error("TreeView: asChild needs exactly one element.");
  }
  const extra: Data = { ...props };
  for (const name of USER_FIRST_HANDLERS) {
    const own = props[name];
    if (typeof own === "function") {
      extra[name] = (event: Event): void => {
        if (!event.defaultPrevented) {
          (own as (event: Event) => void)(event);
        }
      };
    }
  }
  return cloneVNode(child, extra, true);
}

function renderElement(
  tag: string,
  props: Data,
  children: VNodeChild,
  asChild: boolean,
): VNode {
  if (asChild) return asChildVNode(props, children);
  if (children === null || children === undefined) return h(tag, props);
  return h(
    tag,
    props,
    children as string | number | boolean | VNode | VNodeArrayChildren,
  );
}

function withRowKey(node: VNodeChild, row: TreeRow<unknown>): VNodeChild {
  if (Array.isArray(node)) {
    return node.map((child) => withRowKey(child, row));
  }
  if (isVNode(node) && node.key == null) {
    return cloneVNode(node, { key: String(row.id) });
  }
  return node;
}

function rowProps(
  row: TreeRow<unknown>,
  controller: TreeController<unknown>,
  treeId: string,
): Data {
  const labelId = `${treeId}-l-${escapeTreeKey(row.id)}`;
  const aria = getRowAriaProps(
    row,
    {
      selectionMode: controller.selectionMode,
      checkable: controller.checkable,
    },
    treeId,
    labelId,
  );
  return {
    ...aria,
    "data-slot": "tree-item",
    "data-level": row.level,
    "data-state": row.hasChildren
      ? row.expanded
        ? "open"
        : "closed"
      : undefined,
    "data-leaf": row.hasChildren ? "false" : "true",
    "data-selected": row.selected ? "true" : "false",
    "data-checked": controller.checkable ? row.checked : undefined,
    "data-disabled": row.disabled ? "true" : undefined,
    "data-focused": row.focused ? "true" : "false",
    "data-loading": row.loadState === "loading" ? "true" : undefined,
    "data-error": row.loadState === "error" ? "true" : undefined,
    "data-cut": row.cut ? "true" : undefined,
    "data-pending": row.pending ? "true" : undefined,
    "data-filter-match": controller.isFilterMatch(row.id) ? "true" : undefined,
    "data-filter-ancestor": controller.isFilterAncestor(row.id)
      ? "true"
      : undefined,
    style: { "--tree-level": row.level },
  };
}

/** Renders every visible root row through the `#default="{ row }"` slot. */
export const TreeItems = defineComponent({
  name: "TreeItems",
  setup(_props, { slots }) {
    const parent = useTreeContext();
    const renderRow = (row: TreeRow<unknown>): VNodeChild =>
      slots.default?.({ row }) ?? null;
    const context: TreeContextValue = {
      ...parent,
      renderRow,
      virtual: parent.controller.virtualize !== undefined,
    };
    provide(TreeContextKey, context);
    const host = ref<HTMLElement | null>(null);
    const scrollTop = ref(0);
    const viewport = ref(600);
    let detach: (() => void) | null = null;
    onMounted(() => {
      if (context.virtual !== true) return;
      const scroller = host.value?.parentElement;
      if (scroller === null || scroller === undefined) return;
      const update = (): void => {
        scrollTop.value = scroller.scrollTop;
        viewport.value =
          scroller.clientHeight > 0 ? scroller.clientHeight : 600;
      };
      update();
      scroller.addEventListener("scroll", update, { passive: true });
      const observer =
        typeof ResizeObserver === "function"
          ? new ResizeObserver(update)
          : null;
      observer?.observe(scroller);
      detach = () => {
        scroller.removeEventListener("scroll", update);
        observer?.disconnect();
      };
    });
    onBeforeUnmount(() => {
      detach?.();
      detach = null;
    });

    return () => {
      void parent.version.value;
      const controller = parent.controller;
      if (context.virtual === true) {
        const range = controller.getVirtualRange(
          scrollTop.value,
          viewport.value,
        );
        const rows: TreeRow<unknown>[] = [];
        for (let index = range.start; index < range.end; index += 1) {
          const row = controller.getRowAt(index);
          if (row !== null) rows.push(row);
        }
        return h(
          "div",
          {
            ref: host,
            "data-slot": "tree-virtual-spacer",
            style: { height: `${range.totalSize}px` },
          },
          h(
            "div",
            {
              "data-slot": "tree-virtual-inner",
              style: { transform: `translateY(${range.offsetTop}px)` },
            },
            rows.map((row) => withRowKey(renderRow(row), row)),
          ),
        );
      }
      const roots: TreeRow<unknown>[] = [];
      for (const id of controller.getVisibleIds()) {
        const row = controller.getRow(id);
        if (row !== null && row.level === 1) roots.push(row);
      }
      return roots.map((row) => withRowKey(renderRow(row), row));
    };
  },
});

export type TreeItemProps<T = unknown> = {
  readonly row: TreeRow<T>;
  readonly asChild?: boolean;
};

/** The nested container inside an expanded row; deliberately has no label. */
export const TreeGroup = defineComponent({
  name: "TreeGroup",
  setup(_props, { slots }) {
    return () =>
      h(
        "div",
        { role: "group", "data-slot": "tree-group", "data-state": "open" },
        slots.default?.(),
      );
  },
});

/** One `role="treeitem"` row plus its nested `role="group"` when expanded. */
export const TreeItem = defineComponent({
  name: "TreeItem",
  props: {
    row: {
      type: Object as PropType<TreeRow<unknown>>,
      required: true,
    },
    asChild: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = computed(() => props.row);
    provide(RowContextKey, rowRef);

    const setElement = (
      element: Element | ComponentPublicInstance | null,
    ): void => {
      context.registerRow(
        props.row.id,
        element instanceof HTMLElement ? element : null,
      );
    };
    onBeforeUnmount(() => {
      context.registerRow(props.row.id, null);
    });

    const renderGroup = ref(props.row.expanded);
    const groupElement = ref<Element | null>(null);
    let lastChildRows: TreeRow<unknown>[] = [];
    let groupToken = 0;
    watch(
      () => props.row.expanded,
      (expanded) => {
        const token = ++groupToken;
        if (expanded) {
          renderGroup.value = true;
          return;
        }
        if (
          !context.controller.animate ||
          !props.row.hasChildren ||
          context.virtual === true
        ) {
          renderGroup.value = false;
          lastChildRows = [];
          return;
        }
        const element = groupElement.value;
        if (element === null) {
          renderGroup.value = false;
          lastChildRows = [];
          return;
        }
        void waitForExit(element).then(() => {
          if (groupToken === token) {
            renderGroup.value = false;
            lastChildRows = [];
          }
        });
      },
    );

    return () => {
      void context.version.value;
      const row = props.row;
      const ownChildren = slots.default?.() ?? [];
      const props_ = {
        ...rowProps(row, context.controller, context.treeId),
        ref: setElement,
        "data-slot": "tree-item",
      };
      if (props.asChild) {
        return renderElement("div", props_, ownChildren, true);
      }
      const children: VNodeChild[] = [
        h("div", { "data-slot": "tree-item-row" }, ownChildren),
      ];
      if (
        (row.expanded || renderGroup.value) &&
        row.hasChildren &&
        context.virtual !== true
      ) {
        let childRows: TreeRow<unknown>[];
        if (row.expanded) {
          const node = context.controller.model.nodes.get(row.id);
          const childIds = node?.children ?? [];
          childRows = [];
          for (const id of childIds) {
            const child = context.controller.getRow(id);
            if (child !== null) childRows.push(child);
          }
          lastChildRows = childRows;
        } else {
          childRows = lastChildRows;
        }
        children.push(
          h(
            "div",
            {
              key: "group",
              role: "group",
              "data-slot": "tree-group",
              "data-state": row.expanded ? "open" : "closing",
              ref: (element: Element | ComponentPublicInstance | null) => {
                groupElement.value =
                  element instanceof Element ? element : null;
              },
            },
            childRows.map((child) =>
              withRowKey(context.renderRow(child), child),
            ),
          ),
        );
      }
      return h("div", props_, children);
    };
  },
});

export const TreeItemDragHandle = defineComponent({
  name: "TreeItemDragHandle",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    return () =>
      renderElement(
        "span",
        {
          "data-slot": "tree-item-drag-handle",
          "data-zealakit-gesture-handle": "treeview",
          "aria-hidden": "true",
        },
        slots.default?.() ?? "⠿",
        props.asChild,
      );
  },
});

export const TreeItemIndent = defineComponent({
  name: "TreeItemIndent",
  props: { asChild: { type: Boolean, default: false } },
  setup(props) {
    return () =>
      renderElement(
        "span",
        { "data-slot": "tree-item-indent", "aria-hidden": "true" },
        null,
        props.asChild,
      );
  },
});

export const TreeItemToggle = defineComponent({
  name: "TreeItemToggle",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    return () => {
      void context.version.value;
      const row = rowRef.value;
      const ownChildren = slots.default?.() ?? [];
      const children: VNodeChild =
        ownChildren.length > 0
          ? ownChildren
          : row.hasChildren
            ? row.expanded
              ? "▾"
              : "▸"
            : "";
      return renderElement(
        "span",
        {
          "data-slot": "tree-item-toggle",
          "aria-hidden": "true",
          tabIndex: -1,
          "data-leaf": row.hasChildren ? "false" : "true",
        },
        children,
        props.asChild,
      );
    };
  },
});

export const TreeItemCheckbox = defineComponent({
  name: "TreeItemCheckbox",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    return () => {
      void context.version.value;
      const row = rowRef.value;
      const ownChildren = slots.default?.() ?? [];
      const children: VNodeChild =
        ownChildren.length > 0
          ? ownChildren
          : row.checked === "checked"
            ? "☑"
            : row.checked === "indeterminate"
              ? "◪"
              : "☐";
      return renderElement(
        "span",
        {
          "data-slot": "tree-item-checkbox",
          "aria-hidden": "true",
          "data-state": row.checked,
        },
        children,
        props.asChild,
      );
    };
  },
});

export const TreeItemLabel = defineComponent({
  name: "TreeItemLabel",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    return () => {
      void context.version.value;
      const row = rowRef.value;
      return renderElement(
        "span",
        {
          "data-slot": "tree-item-label",
          id: `${context.treeId}-l-${escapeTreeKey(row.id)}`,
        },
        slots.default?.() ?? [],
        props.asChild,
      );
    };
  },
});

export const TreeItemStatus = defineComponent({
  name: "TreeItemStatus",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    return () => {
      void context.version.value;
      const row = rowRef.value;
      const state =
        row.loadState === "loading"
          ? "loading"
          : row.loadState === "error"
            ? "error"
            : undefined;
      return renderElement(
        "span",
        { "data-slot": "tree-item-status", "data-state": state },
        slots.default?.() ?? [],
        props.asChild,
      );
    };
  },
});

export const TreeItemRenameInput = defineComponent({
  name: "TreeItemRenameInput",
  props: { asChild: { type: Boolean, default: false } },
  setup(props) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    const input = ref<HTMLInputElement | null>(null);
    let cleanup: (() => void) | null = null;

    onMounted(() => {
      const element = input.value;
      if (!(element instanceof HTMLInputElement)) return;
      cleanup = attachRenameInput(element, { controller: context.controller });
    });
    onBeforeUnmount(() => {
      cleanup?.();
      cleanup = null;
    });

    return () => {
      void context.version.value;
      const row = rowRef.value;
      const error = context.controller.getRenameError();
      return renderElement(
        "input",
        {
          ref: input,
          type: "text",
          defaultValue: context.controller.getText(row.id),
          "data-slot": "tree-item-rename-input",
          "aria-invalid": error === null ? undefined : "true",
          "aria-describedby":
            error === null
              ? undefined
              : `${getRowDomId(context.treeId, row.id)}-error`,
        },
        null,
        props.asChild,
      );
    };
  },
});

export const TreeItemRenameError = defineComponent({
  name: "TreeItemRenameError",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    const rowRef = useRowRef();
    return () => {
      void context.version.value;
      const row = rowRef.value;
      const ownChildren = slots.default?.() ?? [];
      const error = context.controller.getRenameError();
      const children: VNodeChild =
        ownChildren.length > 0 ? ownChildren : (error ?? "");
      return renderElement(
        "span",
        {
          "data-slot": "tree-item-rename-error",
          id: `${getRowDomId(context.treeId, row.id)}-error`,
        },
        children,
        props.asChild,
      );
    };
  },
});

export const TreeItemAction = defineComponent({
  name: "TreeItemAction",
  props: {
    asChild: { type: Boolean, default: false },
    onClick: {
      type: Function as PropType<(event: MouseEvent) => void>,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    return () => {
      const ownChildren = slots.default?.() ?? [];
      return renderElement(
        "button",
        {
          type: "button",
          tabIndex: -1,
          "data-slot": "tree-item-action",
          onClick: props.onClick ?? (() => undefined),
        },
        ownChildren,
        props.asChild,
      );
    };
  },
});

export const TreeEmpty = defineComponent({
  name: "TreeEmpty",
  props: { asChild: { type: Boolean, default: false } },
  setup(props, { slots }) {
    const context = useTreeContext();
    return () => {
      void context.version.value;
      if (context.controller.getRowCount() > 0) {
        return h("span", { hidden: true });
      }
      return renderElement(
        "div",
        { "data-slot": "tree-empty" },
        slots.default?.() ?? [],
        props.asChild,
      );
    };
  },
});
