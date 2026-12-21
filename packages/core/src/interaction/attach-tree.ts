import { getModality, subscribeModality } from "@zealakit/ui-engine";
import { isImeComposing } from "@zealakit/ui-engine/keyboard";
import { getRowDomId } from "../a11y/ids.js";
import type { TreeKey } from "../model/types.js";
import type { TreeController } from "../create-tree-controller.js";
import { attachPointer } from "./pointer.js";
import { createTreeRoving } from "./roving.js";
import { createTreeTypeahead } from "./typeahead.js";
import { attachVirtualTreeFocus } from "./virtual-focus.js";

export type AttachTreeOptions<T> = {
  readonly controller: TreeController<T>;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  readonly resolveId: (row: HTMLElement) => TreeKey | null;
  readonly treeId?: string | undefined;
  readonly ensureRendered?:
    | ((index: number) => void | Promise<void>)
    | undefined;
  readonly onFocusRow?:
    | ((id: TreeKey, element: HTMLElement) => void)
    | undefined;
  readonly onAnnounce?: ((message: string) => void) | undefined;
};

export type TreeInteractionHandle = {
  readonly sync: () => void;
  readonly destroy: () => void;
};

/**
 * Wire the keyboard mapper, engine roving focus, engine typeahead, pointer
 * selection and modality-driven focus rings to one tree element. All listeners
 * stay on the tree element and are removed by `destroy` (`NP1`).
 */
export function attachTreeInteractions<T>(
  treeElement: HTMLElement,
  options: AttachTreeOptions<T>,
): TreeInteractionHandle {
  const { controller } = options;

  const focusRow = (id: TreeKey): void => {
    const element = options.getRowElement(id);
    if (element === null) return;
    element.focus();
    options.onFocusRow?.(id, element);
  };

  let lastFocusVisibleRow: HTMLElement | null = null;
  const applyFocusVisible = (): void => {
    const visible = getModality() === "keyboard";
    const focusedId = controller.getFocusedId();
    const focusedEl =
      visible && focusedId !== null ? options.getRowElement(focusedId) : null;
    if (lastFocusVisibleRow !== null && lastFocusVisibleRow !== focusedEl) {
      lastFocusVisibleRow.removeAttribute("data-focus-visible");
    }
    if (focusedEl !== null) {
      focusedEl.setAttribute("data-focus-visible", "true");
    }
    lastFocusVisibleRow = focusedEl;
  };

  const cachedComputedDir: "ltr" | "rtl" =
    typeof getComputedStyle === "function" &&
    getComputedStyle(treeElement).direction === "rtl"
      ? "rtl"
      : "ltr";
  const resolvedDir = (): "ltr" | "rtl" => {
    if (controller.dir === "ltr" || controller.dir === "rtl") {
      return controller.dir;
    }
    const declared = treeElement.closest("[dir]")?.getAttribute("dir");
    if (declared === "rtl" || declared === "ltr") return declared;
    return cachedComputedDir;
  };

  const typeahead = createTreeTypeahead({
    getRowCount: () => controller.getRowCount(),
    getRowAt: (index) => controller.getRowAt(index),
    getTextAt: (index) => {
      const row = controller.getRowAt(index);
      return row === null ? "" : controller.getText(row.id);
    },
    getFocusedIndex: () => {
      const focused = controller.getFocusedId();
      return focused === null ? -1 : controller.getIndexOf(focused);
    },
    isRenaming: () => controller.getRenamingId() !== null,
    onMatch: (index) => {
      const row = controller.getRowAt(index);
      if (row === null) return;
      controller.setFocused(row.id);
      focusRow(row.id);
    },
  });

  const onKeyDown = (event: KeyboardEvent): void => {
    if (isImeComposing(event)) return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest(
        '[data-slot="tree-item-rename-input"], [data-slot="tree-item-action"]',
      ) !== null
    ) {
      return;
    }
    if (event.key === "Tab") return;
    const handled = controller.handleKeyEvent(event, resolvedDir());
    if (handled) {
      event.preventDefault();
      const focused = controller.getFocusedId();
      // F2 opens a rename input that owns focus; refocusing the row here would
      // blur the input immediately and cancel the rename.
      if (focused !== null && controller.getRenamingId() === null) {
        focusRow(focused);
      }
      applyFocusVisible();
      return;
    }
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      typeahead.handleKeyDown(event)
    ) {
      event.preventDefault();
    }
  };

  const onFocusIn = (event: FocusEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const row = target.closest<HTMLElement>('[role="treeitem"]');
    if (row === null || !treeElement.contains(row)) return;
    const id = options.resolveId(row);
    if (id !== null && controller.getFocusedId() !== id)
      controller.setFocused(id);
  };

  const pointerCleanup = attachPointer(treeElement, {
    controller,
    resolveId: options.resolveId,
    onFocusRow: options.onFocusRow,
  });

  const virtualFocus =
    controller.virtualize === undefined
      ? null
      : attachVirtualTreeFocus(treeElement, {
          controller,
          getRowId: (id) => getRowDomId(options.treeId ?? treeElement.id, id),
          ensureRendered:
            options.ensureRendered ??
            ((index) => {
              const estimate = controller.virtualize?.estimateRowHeight ?? 32;
              const top = index * estimate;
              const bottom = top + estimate;
              const viewTop = treeElement.scrollTop;
              const viewBottom = viewTop + treeElement.clientHeight;
              if (top < viewTop) {
                treeElement.scrollTop = top;
              } else if (bottom > viewBottom && treeElement.clientHeight > 0) {
                treeElement.scrollTop = bottom - treeElement.clientHeight;
              }
            }),
          onActiveChange: () => applyFocusVisible(),
          typeahead,
        });

  if (virtualFocus === null) {
    treeElement.addEventListener("keydown", onKeyDown);
  }
  treeElement.addEventListener("focusin", onFocusIn);

  const roving =
    virtualFocus !== null
      ? null
      : createTreeRoving(treeElement, {
          getRowCount: () => controller.getRowCount(),
          getRowElement: (index) => {
            const row = controller.getRowAt(index);
            return row === null ? null : options.getRowElement(row.id);
          },
          getFocusedIndex: () => {
            const focused = controller.getFocusedId();
            return focused === null ? -1 : controller.getIndexOf(focused);
          },
          onActivate: (index) => {
            // The engine resolves a focus inside a nested group to its ancestor row
            // (`element.contains`), which would steal focus from the real row. Only
            // accept an activation that actually landed on that row element.
            const row = controller.getRowAt(index);
            if (row === null) return;
            const element = options.getRowElement(row.id);
            if (
              element !== null &&
              treeElement.ownerDocument.activeElement === element
            ) {
              controller.setFocused(row.id);
            }
          },
        });

  const modalityCleanup = subscribeModality(() => applyFocusVisible());

  const sync = (): void => {
    if (virtualFocus !== null) {
      virtualFocus.sync();
      applyFocusVisible();
      return;
    }
    roving?.sync();
    const rows = [
      ...treeElement.querySelectorAll<HTMLElement>('[role="treeitem"]'),
    ];
    treeElement.tabIndex = rows.length === 0 ? 0 : -1;
    for (const row of rows) row.tabIndex = -1;
    const focused = controller.getFocusedId();
    if (focused !== null) {
      const element = options.getRowElement(focused);
      if (element !== null) {
        element.tabIndex = 0;
        roving?.setActiveIndex(controller.getIndexOf(focused));
      }
    } else if (rows.length > 0) {
      // TV-FOCUS-3: re-enter on the first visible selected row, else row 0.
      const selected = rows.find((row) => {
        const id = options.resolveId(row);
        return id !== null && controller.isSelected(id);
      });
      const initial = selected ?? rows[0];
      if (initial !== undefined) initial.tabIndex = 0;
    }
    applyFocusVisible();
  };

  return {
    sync,
    destroy() {
      if (virtualFocus === null) {
        treeElement.removeEventListener("keydown", onKeyDown);
      }
      treeElement.removeEventListener("focusin", onFocusIn);
      pointerCleanup();
      modalityCleanup();
      typeahead.destroy();
      virtualFocus?.destroy();
      roving?.destroy();
      treeElement.tabIndex = -1;
    },
  };
}
