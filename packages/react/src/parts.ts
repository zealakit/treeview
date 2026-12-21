"use client";

/* oxlint-disable react/refs -- refs are created and handed to React; they are never read during render. */
import {
  Children,
  cloneElement,
  createContext,
  createElement,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactElement, ReactNode } from "react";
import {
  attachRenameInput,
  escapeTreeKey,
  getRowAriaProps,
  getRowDomId,
} from "@zealakit/treeview";
import type { TreeRow } from "@zealakit/treeview";
import { waitForExit } from "@zealakit/ui-engine/presence";
import { TreeContext, useTreeContext } from "./tree-context.js";

type AnyProps = Record<string, unknown>;

const RowContext = createContext<TreeRow<unknown> | null>(null);

function useRow<T>(): TreeRow<T> {
  const row = useContext(RowContext);
  if (row === null)
    throw new Error("TreeView: this part must be inside <TreeItem>.");
  return row as TreeRow<T>;
}

function mergeProps(base: AnyProps, extra: AnyProps): AnyProps {
  const merged: AnyProps = { ...base, ...extra };
  const baseClass = base.className;
  const extraClass = extra.className;
  if (typeof baseClass === "string" || typeof extraClass === "string") {
    merged.className = [baseClass, extraClass].filter(Boolean).join(" ");
  }
  for (const handler of ["onClick", "onKeyDown", "onDoubleClick"]) {
    const own = base[handler];
    const user = extra[handler];
    if (typeof own === "function" && typeof user === "function") {
      merged[handler] = (event: unknown) => {
        (user as (event: unknown) => void)(event);
        const prevented =
          typeof event === "object" &&
          event !== null &&
          (event as { defaultPrevented?: boolean }).defaultPrevented === true;
        if (!prevented) (own as (event: unknown) => void)(event);
      };
    }
  }
  const ref = base.ref;
  if (typeof extra.ref === "function" && typeof ref === "function") {
    merged.ref = (node: unknown) => {
      (ref as (node: unknown) => void)(node);
      (extra.ref as (node: unknown) => void)(node);
    };
  }
  return merged;
}

function renderElement(
  tag: string,
  props: AnyProps,
  children: ReactNode,
  asChild: boolean,
): ReactElement {
  if (asChild) {
    const child = Children.only(children);
    if (!isValidElement(child)) {
      throw new Error("TreeView: asChild needs exactly one React element.");
    }
    return cloneElement(
      child as ReactElement<AnyProps>,
      mergeProps(props, (child.props ?? {}) as AnyProps),
    );
  }
  return createElement(tag, props, children);
}

function rowProps<T>(
  row: TreeRow<T>,
  controller: ReturnType<typeof useTreeContext<T>>["controller"],
  treeId: string,
): AnyProps {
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

export type TreeItemProps<T> = {
  readonly row: TreeRow<T>;
  readonly children?: ReactNode;
  readonly asChild?: boolean;
};

export function TreeItem<T>(props: TreeItemProps<T>): ReactElement {
  const { controller, treeId, renderRow, registerRow, virtual } =
    useTreeContext<T>();
  const { row } = props;
  const ref = useCallback(
    (node: HTMLElement | null) => registerRow(row.id, node),
    [registerRow, row.id],
  );
  const rowContent = createElement(
    "div",
    { "data-slot": "tree-item-row", key: "row" },
    props.children,
  );
  const children: ReactNode[] = [rowContent];
  const [renderGroup, setRenderGroup] = useState(row.expanded);
  const groupRef = useRef<HTMLElement | null>(null);
  const lastChildRowsRef = useRef<readonly TreeRow<T>[]>([]);
  const tokenRef = useRef(0);
  useEffect(() => {
    const token = ++tokenRef.current;
    if (row.expanded) {
      // oxlint-disable-next-line react/set-state-in-effect -- keep group mounted through exit.
      setRenderGroup(true);
      return;
    }
    if (!controller.animate || !row.hasChildren || virtual === true) {
      setRenderGroup(false);
      lastChildRowsRef.current = [];
      return;
    }
    const element = groupRef.current;
    if (element === null) {
      setRenderGroup(false);
      lastChildRowsRef.current = [];
      return;
    }
    void waitForExit(element).then(() => {
      if (tokenRef.current === token) {
        setRenderGroup(false);
        lastChildRowsRef.current = [];
      }
    });
  }, [row.expanded, row.hasChildren, controller, virtual]);
  let group: ReactElement | null = null;
  if ((row.expanded || renderGroup) && row.hasChildren && virtual !== true) {
    let rows: readonly TreeRow<T>[];
    if (row.expanded) {
      const node = controller.model.nodes.get(row.id);
      const childIds = node?.children ?? [];
      rows = childIds
        .map((id) => controller.getRow(id))
        .filter((child): child is TreeRow<T> => child !== null);
      lastChildRowsRef.current = rows;
    } else {
      rows = lastChildRowsRef.current;
    }
    group = createElement(
      TreeGroup,
      {
        key: "group",
        state: row.expanded ? "open" : "closing",
        elementRef: (element: HTMLElement | null) => {
          groupRef.current = element;
        },
      },
      rows.map((child) => renderRow(child)),
    );
    children.push(group);
  }
  const treeItemProps = {
    ...rowProps(row, controller, treeId),
    ref,
    "data-slot": "tree-item",
  };
  if (props.asChild === true) {
    const child = Children.only(props.children);
    if (!isValidElement(child)) {
      throw new Error("TreeView: asChild needs exactly one React element.");
    }
    const childProps = (child.props ?? {}) as AnyProps;
    const element = cloneElement(
      child as ReactElement<AnyProps>,
      mergeProps(treeItemProps, childProps),
      createElement(
        "div",
        { "data-slot": "tree-item-row", key: "row" },
        childProps.children as ReactNode,
      ),
      group,
    );
    return createElement(RowContext.Provider, { value: row }, element);
  }
  const element = renderElement("div", treeItemProps, children, false);
  return createElement(RowContext.Provider, { value: row }, element);
}

export function TreeGroup(props: {
  readonly children?: ReactNode;
  readonly state?: "open" | "closing" | undefined;
  readonly elementRef?: ((element: HTMLElement | null) => void) | undefined;
}): ReactElement {
  return createElement(
    "div",
    {
      role: "group",
      "data-slot": "tree-group",
      "data-state": props.state ?? "open",
      ref: props.elementRef,
    },
    props.children,
  );
}

export function TreeItemDragHandle(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  return renderElement(
    "span",
    {
      "data-slot": "tree-item-drag-handle",
      "data-zealakit-gesture-handle": "treeview",
      "aria-hidden": "true",
    },
    props.children ?? "⠿",
    props.asChild === true,
  );
}

export function TreeItemIndent(props: {
  readonly asChild?: boolean;
}): ReactElement {
  return renderElement(
    "span",
    { "data-slot": "tree-item-indent", "aria-hidden": "true" },
    null,
    props.asChild === true,
  );
}

export function TreeItemToggle(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const row = useRow();
  return renderElement(
    "span",
    {
      "data-slot": "tree-item-toggle",
      "aria-hidden": "true",
      tabIndex: -1,
      "data-leaf": row.hasChildren ? "false" : "true",
    },
    props.children ?? (row.hasChildren ? (row.expanded ? "▾" : "▸") : ""),
    props.asChild === true,
  );
}

export function TreeItemCheckbox(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const row = useRow();
  return renderElement(
    "span",
    {
      "data-slot": "tree-item-checkbox",
      "aria-hidden": "true",
      "data-state": row.checked,
    },
    props.children ??
      (row.checked === "checked"
        ? "☑"
        : row.checked === "indeterminate"
          ? "◪"
          : "☐"),
    props.asChild === true,
  );
}

export function TreeItemLabel(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const row = useRow();
  const { treeId } = useTreeContext();
  return renderElement(
    "span",
    {
      "data-slot": "tree-item-label",
      id: `${treeId}-l-${escapeTreeKey(row.id)}`,
    },
    props.children,
    props.asChild === true,
  );
}

export function TreeItemStatus(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const row = useRow();
  const state =
    row.loadState === "loading"
      ? "loading"
      : row.loadState === "error"
        ? "error"
        : undefined;
  return renderElement(
    "span",
    { "data-slot": "tree-item-status", "data-state": state },
    props.children,
    props.asChild === true,
  );
}

export function TreeItemRenameInput(props: {
  readonly asChild?: boolean;
}): ReactElement {
  const row = useRow();
  const { controller, treeId } = useTreeContext();
  const ref = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const input = ref.current;
    if (input === null) return undefined;
    return attachRenameInput(input, { controller });
  }, [controller]);
  const error = controller.getRenameError();
  return renderElement(
    "input",
    {
      ref,
      type: "text",
      defaultValue: controller.getText(row.id),
      "data-slot": "tree-item-rename-input",
      "aria-invalid": error === null ? undefined : "true",
      "aria-describedby":
        error === null ? undefined : `${getRowDomId(treeId, row.id)}-error`,
    },
    null,
    props.asChild === true,
  );
}

export function TreeItemRenameError(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const row = useRow();
  const { controller, treeId } = useTreeContext();
  return renderElement(
    "span",
    {
      "data-slot": "tree-item-rename-error",
      id: `${getRowDomId(treeId, row.id)}-error`,
    },
    props.children ?? controller.getRenameError(),
    props.asChild === true,
  );
}

export function TreeItemAction(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
  readonly onClick?: (event: unknown) => void;
}): ReactElement {
  return renderElement(
    "button",
    {
      type: "button",
      tabIndex: -1,
      "data-slot": "tree-item-action",
      onClick: props.onClick ?? (() => undefined),
    },
    props.children,
    props.asChild === true,
  );
}

export function TreeEmpty(props: {
  readonly asChild?: boolean;
  readonly children?: ReactNode;
}): ReactElement {
  const { controller } = useTreeContext();
  if (controller.getRowCount() > 0)
    return createElement("span", { hidden: true });
  return renderElement(
    "div",
    { "data-slot": "tree-empty" },
    props.children,
    props.asChild === true,
  );
}

export function TreeItems<T>(props: {
  readonly children: (row: TreeRow<T>) => ReactNode;
}): ReactElement {
  const context = useTreeContext<T>();
  useSyncExternalStore(
    context.controller.subscribe,
    context.controller.getVersion,
    context.controller.getVersion,
  );
  const virtual = context.controller.virtualize;
  const [scroll, setScroll] = useState({ top: 0, height: 600 });
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (virtual === undefined) return undefined;
    const scroller = host.current?.parentElement;
    if (scroller === null || scroller === undefined) return undefined;
    const update = (): void => {
      setScroll({
        top: scroller.scrollTop,
        height: scroller.clientHeight > 0 ? scroller.clientHeight : 600,
      });
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    observer?.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [virtual]);

  const value = {
    ...context,
    renderRow: props.children,
    virtual: virtual !== undefined,
  };
  if (virtual === undefined) {
    const roots = context.controller
      .getVisibleIds()
      .map((id) => context.controller.getRow(id))
      .filter((row): row is TreeRow<T> => row !== null && row.level === 1);
    return createElement(
      TreeContext.Provider,
      { value: value as never },
      roots.map((row) => props.children(row)),
    );
  }
  const range = context.controller.getVirtualRange(scroll.top, scroll.height);
  const rows: TreeRow<T>[] = [];
  for (let index = range.start; index < range.end; index += 1) {
    const row = context.controller.getRowAt(index);
    if (row !== null) rows.push(row);
  }
  return createElement(
    TreeContext.Provider,
    { value: value as never },
    createElement(
      "div",
      {
        ref: host,
        "data-slot": "tree-virtual-spacer",
        style: { height: `${range.totalSize}px` },
      },
      createElement(
        "div",
        {
          "data-slot": "tree-virtual-inner",
          style: { transform: `translateY(${range.offsetTop}px)` },
        },
        rows.map((row) => props.children(row)),
      ),
    ),
  );
}
