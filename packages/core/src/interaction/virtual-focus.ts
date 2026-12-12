import { createActiveDescendant } from "@zealakit/ui-engine/keyboard";
import { isImeComposing } from "@zealakit/ui-engine/keyboard";
import type { TreeController } from "../create-tree-controller.js";
import type { TreeKey } from "../model/types.js";
import { resolveDir } from "./dir.js";

export type AttachVirtualTreeFocusOptions<T> = {
  readonly controller: TreeController<T>;
  readonly getRowId: (id: TreeKey) => string;
  readonly ensureRendered?:
    | ((index: number) => void | Promise<void>)
    | undefined;
  readonly onActiveChange?: ((id: TreeKey | null) => void) | undefined;
  readonly typeahead?:
    | { readonly handleKeyDown: (event: KeyboardEvent) => boolean }
    | undefined;
};

export type VirtualTreeFocusHandle = {
  readonly sync: () => void;
  readonly destroy: () => void;
};

/** Keep DOM focus on the tree and navigate with `aria-activedescendant`. */
export function attachVirtualTreeFocus<T>(
  treeElement: HTMLElement,
  options: AttachVirtualTreeFocusOptions<T>,
): VirtualTreeFocusHandle {
  const { controller } = options;
  const handle = createActiveDescendant({
    container: treeElement,
    count: () => controller.getRowCount(),
    getIdAt: (index) => {
      const row = controller.getRowAt(index);
      return row === null ? null : options.getRowId(row.id);
    },
    direction:
      controller.dir === "auto"
        ? resolveDir(treeElement, "auto")
        : controller.dir,
    isDisabledAt: (index) => {
      const row = controller.getRowAt(index);
      return row === null || row.disabled;
    },
    ...(options.ensureRendered === undefined
      ? {}
      : { ensureRendered: options.ensureRendered }),
    onActiveChange: (index) => {
      const row = controller.getRowAt(index);
      if (row !== null) {
        controller.setFocused(row.id);
        options.onActiveChange?.(row.id);
      }
    },
  });

  const onKeyDown = (event: KeyboardEvent): void => {
    if (isImeComposing(event)) return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('[data-slot="tree-item-rename-input"]') !== null
    ) {
      return;
    }
    if (handle.handleKeyDown(event)) {
      event.preventDefault();
      return;
    }
    if (
      controller.handleKeyEvent(event, resolveDir(treeElement, controller.dir))
    ) {
      event.preventDefault();
      return;
    }
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      options.typeahead?.handleKeyDown(event)
    ) {
      event.preventDefault();
    }
  };

  treeElement.tabIndex = 0;
  treeElement.addEventListener("keydown", onKeyDown);

  const sync = (): void => {
    handle.refresh();
    const focused = controller.getFocusedId();
    if (focused !== null) {
      const at = controller.getIndexOf(focused);
      if (at >= 0) handle.setActive(at);
    }
    treeElement.tabIndex = 0;
  };
  sync();

  return {
    sync,
    destroy() {
      treeElement.removeEventListener("keydown", onKeyDown);
      handle.destroy();
      treeElement.removeAttribute("aria-activedescendant");
      treeElement.tabIndex = -1;
    },
  };
}
