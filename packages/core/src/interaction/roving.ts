import { createRovingFocus } from "@zealakit/ui-engine/keyboard";
import type { RovingFocusHandle } from "@zealakit/ui-engine/keyboard";
import type { TreeKey } from "../model/types.js";

export type TreeRovingOptions = {
  readonly getRowCount: () => number;
  readonly getRowElement: (index: number) => HTMLElement | null;
  readonly getFocusedIndex: () => number;
  readonly onActivate: (index: number) => void;
};

export type TreeRoving = {
  readonly sync: () => void;
  readonly setActiveIndex: (index: number) => void;
  readonly destroy: () => void;
};

/**
 * Engine roving focus in element mode: it owns the single `tabindex="0"` and
 * reports keyboard/pointer activation. The APG tree mapper remains the source of
 * truth for which row is focused.
 */
export function createTreeRoving(
  container: HTMLElement,
  options: TreeRovingOptions,
): TreeRoving {
  const rows = (): readonly HTMLElement[] => {
    const items: HTMLElement[] = [];
    for (let index = 0; index < options.getRowCount(); index += 1) {
      const row = options.getRowElement(index);
      if (row !== null) items.push(row);
    }
    return items;
  };

  const handle: RovingFocusHandle = createRovingFocus({
    container,
    items: rows,
    orientation: "vertical",
    wrap: false,
    homeEnd: true,
    onActiveChange: (_item, index) => options.onActivate(index),
  });

  return {
    sync() {
      const index = options.getFocusedIndex();
      if (index >= 0) {
        handle.setActive(index, { focus: false });
      } else {
        handle.refresh();
      }
    },
    setActiveIndex(index) {
      if (index < 0) return;
      handle.setActive(index, { focus: false });
    },
    destroy() {
      handle.destroy();
    },
  };
}

/** Row ids in visible order, used by the adapter to resolve elements. */
export type RowLocator = (id: TreeKey) => HTMLElement | null;
