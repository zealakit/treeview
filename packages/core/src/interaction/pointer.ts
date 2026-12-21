import { isPrimaryPointer } from "@zealakit/ui-engine/pointer";
import type { TreeKey } from "../model/types.js";
import type { TreeController } from "../create-tree-controller.js";

export type PointerOptions<T> = {
  readonly controller: TreeController<T>;
  readonly resolveId: (row: HTMLElement) => TreeKey | null;
  readonly onFocusRow?:
    | ((id: TreeKey, element: HTMLElement) => void)
    | undefined;
};

function slotOf(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  const slot = target.closest("[data-slot]");
  return slot?.getAttribute("data-slot") ?? null;
}

/** Pointer selection and toggles (`TV-E-21`, APG pointer behaviour). */
export function attachPointer<T>(
  treeElement: HTMLElement,
  options: PointerOptions<T>,
): () => void {
  const { controller } = options;

  const onClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest<HTMLElement>('[role="treeitem"]');
    if (row === null || !treeElement.contains(row)) return;
    if (treeElement.querySelector('[data-slot="tree-item-row"]') !== null) {
      const rowContent = event.target.closest<HTMLElement>(
        '[data-slot="tree-item-row"]',
      );
      if (rowContent === null) {
        // A click on the row chrome itself is fine; only group whitespace is dead.
        const target = event.target;
        if (target !== row && target.closest('[role="group"]') !== null) return;
      } else if (rowContent.closest('[role="treeitem"]') !== row) {
        return;
      }
    }
    const id = options.resolveId(row);
    if (id === null) return;
    const slot = slotOf(event.target);
    if (slot === "tree-item-action" || slot === "tree-item-rename-input") {
      return;
    }
    if (slot === "tree-item-toggle") {
      controller.toggleExpand(id);
      return;
    }
    if (slot === "tree-item-checkbox") {
      controller.toggleCheck(id);
      return;
    }
    controller.setFocused(id);
    options.onFocusRow?.(id, row);
    if (controller.selectionMode === "none") return;
    if (controller.selectionMode === "multiple") {
      if (event.shiftKey && (event.ctrlKey || event.metaKey)) {
        controller.select(id, "add-range");
      } else if (event.shiftKey) {
        controller.select(id, "range");
      } else if (event.ctrlKey || event.metaKey) {
        controller.select(id, "toggle");
      } else {
        controller.select(id, "replace");
      }
      return;
    }
    controller.select(id, "replace");
  };

  const onDoubleClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest<HTMLElement>('[role="treeitem"]');
    if (row === null || !treeElement.contains(row)) return;
    if (treeElement.querySelector('[data-slot="tree-item-row"]') !== null) {
      const rowContent = event.target.closest<HTMLElement>(
        '[data-slot="tree-item-row"]',
      );
      if (rowContent === null) {
        // A click on the row chrome itself is fine; only group whitespace is dead.
        const target = event.target;
        if (target !== row && target.closest('[role="group"]') !== null) return;
      } else if (rowContent.closest('[role="treeitem"]') !== row) {
        return;
      }
    }
    const id = options.resolveId(row);
    if (id === null) return;
    const slot = slotOf(event.target);
    if (
      slot === "tree-item-toggle" ||
      slot === "tree-item-checkbox" ||
      slot === "tree-item-action" ||
      slot === "tree-item-rename-input"
    ) {
      return;
    }
    const node = controller.model.nodes.get(id);
    if (node === undefined) return;
    if (node.children === null || node.children.length > 0) {
      controller.toggleExpand(id);
    } else {
      controller.runAction(id);
    }
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (!isPrimaryPointer(event)) return;
    const focused = controller.getFocusedId();
    if (focused === null) return;
    const row =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[role="treeitem"]')
        : null;
    if (row === null || !treeElement.contains(row)) return;
    row.removeAttribute("data-focus-visible");
  };

  treeElement.addEventListener("click", onClick);
  treeElement.addEventListener("dblclick", onDoubleClick);
  treeElement.addEventListener("pointerdown", onPointerDown);
  return () => {
    treeElement.removeEventListener("click", onClick);
    treeElement.removeEventListener("dblclick", onDoubleClick);
    treeElement.removeEventListener("pointerdown", onPointerDown);
  };
}
