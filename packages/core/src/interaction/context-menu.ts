import { onContextMenu, createLongPress } from "@zealakit/ui-engine/pointer";
import type { ContextMenuEvent } from "@zealakit/ui-engine/pointer";
import type { TreeController } from "../create-tree-controller.js";
import type { TreeKey } from "../model/types.js";

export type TreeContextMenuEvent = {
  readonly id: TreeKey;
  readonly ids: readonly TreeKey[];
  readonly clientX: number;
  readonly clientY: number;
  readonly pointerType: "mouse" | "touch" | "pen" | "keyboard";
  readonly anchor: HTMLElement | null;
};

export type ContextMenuOptions<T> = {
  readonly controller: TreeController<T>;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  readonly resolveId: (row: HTMLElement) => TreeKey | null;
  readonly onContextMenu: (event: TreeContextMenuEvent) => void;
};

/**
 * Context-menu emission for pointer, long-press and keyboard. TreeView renders
 * no menu itself (`X36`); the consumer owns the menu (`TV-MENU-1..5`).
 */
export function attachContextMenu<T>(
  treeElement: HTMLElement,
  options: ContextMenuOptions<T>,
): () => void {
  const { controller } = options;

  const emit = (
    id: TreeKey,
    clientX: number,
    clientY: number,
    pointerType: TreeContextMenuEvent["pointerType"],
  ): void => {
    let ids = controller.getSelectedIds();
    if (!ids.includes(id)) {
      controller.setFocused(id);
      if (controller.selectionMode === "multiple") {
        controller.select(id, "replace");
      } else if (controller.selectionMode === "single") {
        controller.select(id, "replace");
      }
      ids = [id];
    } else {
      controller.setFocused(id);
    }
    options.onContextMenu({
      id,
      ids: [...ids],
      clientX,
      clientY,
      pointerType,
      anchor: options.getRowElement(id),
    });
  };

  const pointerCleanup = onContextMenu(
    treeElement,
    (event: ContextMenuEvent) => {
      if (!(event.originalEvent.target instanceof Element)) return;
      const row =
        event.originalEvent.target.closest<HTMLElement>('[role="treeitem"]');
      if (row === null || !treeElement.contains(row)) return;
      const id = options.resolveId(row);
      if (id === null) return;
      event.originalEvent.preventDefault();
      emit(id, event.clientX, event.clientY, event.pointerType);
    },
  );

  const longPressCleanup = createLongPress(treeElement, {
    pointerTypes: ["touch", "pen"],
    onLongPress: (event) => {
      if (!(event.target instanceof Element)) return;
      const row = event.target.closest<HTMLElement>('[role="treeitem"]');
      if (row === null || !treeElement.contains(row)) return;
      const id = options.resolveId(row);
      if (id === null) return;
      emit(id, event.clientX, event.clientY, "touch");
    },
  });

  const onKeyDown = (event: KeyboardEvent): void => {
    if (
      event.target instanceof Element &&
      event.target.closest('[data-slot="tree-item-rename-input"]') !== null
    ) {
      return;
    }
    const keyboardMenu =
      event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
    if (!keyboardMenu) return;
    const focused = controller.getFocusedId();
    if (focused === null) return;
    const row = options.getRowElement(focused);
    const rect = row?.getBoundingClientRect();
    const right = getComputedStyle(treeElement).direction === "rtl";
    event.preventDefault();
    emit(
      focused,
      right ? (rect?.right ?? 0) : (rect?.left ?? 0),
      rect?.bottom ?? 0,
      "keyboard",
    );
  };
  treeElement.addEventListener("keydown", onKeyDown);

  return () => {
    pointerCleanup();
    longPressCleanup();
    treeElement.removeEventListener("keydown", onKeyDown);
  };
}
