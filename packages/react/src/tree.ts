"use client";

/* oxlint-disable react/refs -- the row registry ref is only read inside event handlers. */
import { useCallback, useEffect, useMemo, useRef, createElement } from "react";
import type { ReactElement, ReactNode } from "react";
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
  TreeKey,
  TreeOptions,
  TreeRow,
} from "@zealakit/treeview";
import { TreeContext } from "./tree-context.js";
import type { TreeContextValue } from "./tree-context.js";
import { useTree } from "./use-tree.js";

export type TreeProps<T> = TreeOptions<T> & {
  readonly children?: ReactNode;
  readonly className?: string;
  readonly onController?: ((controller: TreeController<T>) => void) | undefined;
  readonly onContextMenu?: ((event: TreeContextMenuEvent) => void) | undefined;
  readonly "aria-label"?: string | undefined;
  readonly "aria-labelledby"?: string | undefined;
  readonly draggable?: boolean | TreeDragConfig | undefined;
  readonly renderRow: (row: TreeRow<T>) => ReactNode;
};

/** Root provider: creates the controller, the tree element and the interaction layer. */
export function Tree<T>(props: TreeProps<T>): ReactElement {
  const { controller, treeId } = useTree(props);
  const { onController, onContextMenu, draggable } = props;
  const elementRef = useRef<HTMLDivElement | null>(null);
  const rows = useRef(new Map<TreeKey, HTMLElement>());
  const elementToId = useRef(new WeakMap<HTMLElement, TreeKey>());

  const registerRow = useCallback(
    (id: TreeKey, element: HTMLElement | null) => {
      if (element === null) {
        const prev = rows.current.get(id);
        if (prev !== undefined) elementToId.current.delete(prev);
        rows.current.delete(id);
      } else {
        rows.current.set(id, element);
        elementToId.current.set(element, id);
      }
    },
    [],
  );
  const getRowElement = useCallback(
    (id: TreeKey) => rows.current.get(id) ?? null,
    [],
  );

  const resolveId = useCallback(
    (row: HTMLElement): TreeKey | null => elementToId.current.get(row) ?? null,
    [],
  );

  useEffect(() => {
    onController?.(controller);
  }, [controller, onController]);

  const interactionsRef = useRef<ReturnType<
    typeof attachTreeInteractions
  > | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (element === null) return undefined;
    if (
      !element.hasAttribute("aria-label") &&
      !element.hasAttribute("aria-labelledby")
    ) {
      console.warn(
        "TreeView: give the tree an aria-label or aria-labelledby so it has an accessible name.",
      );
    }
    const handle = attachTreeInteractions(element, {
      controller,
      getRowElement,
      resolveId,
    });
    interactionsRef.current = handle;
    handle.sync();
    const unsubSync = controller.subscribe(() => {
      interactionsRef.current?.sync();
    });
    const drag =
      draggable === undefined || draggable === false
        ? null
        : attachTreeDrag(element, {
            controller,
            getRowElement,
            resolveId,
            ...(draggable === true ? {} : { config: draggable }),
            getDir: () =>
              controller.dir === "rtl"
                ? "rtl"
                : controller.dir === "ltr"
                  ? "ltr"
                  : getComputedStyle(element).direction === "rtl"
                    ? "rtl"
                    : "ltr",
          });
    const menu =
      onContextMenu === undefined
        ? () => undefined
        : attachContextMenu(element, {
            controller,
            getRowElement,
            resolveId,
            onContextMenu,
          });
    return () => {
      unsubSync();
      drag?.destroy();
      menu();
      handle.destroy();
      interactionsRef.current = null;
    };
  }, [controller, getRowElement, resolveId, onContextMenu, draggable]);

  const value = useMemo<TreeContextValue<T>>(
    () => ({
      controller,
      treeId,
      renderRow: props.renderRow,
      registerRow,
      getRowElement,
    }),
    [controller, treeId, props.renderRow, registerRow, getRowElement],
  );

  const treeAria = getTreeAriaProps({
    treeId,
    selectionMode: controller.selectionMode,
    checkable: controller.checkable,
  });

  return createElement(
    TreeContext.Provider,
    { value: value as never },
    createElement(
      "div",
      {
        ref: elementRef,
        role: "tree",
        id: treeId,
        "aria-multiselectable": treeAria["aria-multiselectable"],
        "aria-orientation": controller.orientation,
        "aria-label": props["aria-label"],
        "aria-labelledby": props["aria-labelledby"],
        "data-orientation": controller.orientation,
        dir: controller.dir === "auto" ? undefined : controller.dir,
        className: props.className,
        "data-slot": "tree",
      },
      props.children,
    ),
  );
}
