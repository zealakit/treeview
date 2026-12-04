import type { TreeKey, TreeOrientation } from "../model/types.js";

/** Modifier slice of a keyboard event, framework-free for testability. */
export type KeyModifiers = {
  readonly ctrl?: boolean;
  readonly meta?: boolean;
  readonly alt?: boolean;
  readonly shift?: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
};

export type KeyboardControllerMove = (
  ids: readonly TreeKey[],
  target: { readonly parentId: TreeKey | null; readonly index: number },
) => Promise<unknown>;

/** The controller surface the APG mapper needs (keeps this module DOM-free). */
export type KeyboardController = {
  readonly dir: "ltr" | "rtl" | "auto";
  readonly checkable: boolean;
  readonly selectionMode: "none" | "single" | "multiple";
  readonly orientation?: TreeOrientation | undefined;
  readonly keyboardMove?: boolean;
  readonly keyboardReorder?: boolean;
  getRowCount(): number;
  getVisibleIds(): readonly TreeKey[];
  getFocusedId(): TreeKey | null;
  setFocused(id: TreeKey | null): void;
  getIndexOf(id: TreeKey): number;
  isExpanded(id: TreeKey): boolean;
  expand(id: TreeKey): void;
  collapse(id: TreeKey): void;
  expandSiblings(id: TreeKey): void;
  select(
    id: TreeKey,
    kind?: "replace" | "toggle" | "range" | "add-range",
  ): void;
  selectAll(): void;
  toggleCheck(id: TreeKey): void;
  getParentId(id: TreeKey): TreeKey | null;
  getSiblingIds(id: TreeKey): readonly TreeKey[];
  startRename(id: TreeKey): boolean;
  cut(ids?: readonly TreeKey[]): void;
  paste(targetId?: TreeKey): Promise<unknown>;
  clearCut(): void;
  getCutIds(): readonly TreeKey[];
  runAction(id: TreeKey): void;
  readonly move?: KeyboardControllerMove;
};

const KEY_SPACE = " ";

/**
 * Pure APG tree keyboard mapper (`APG-tree-1..12`, `TV-KEY-5..9`).
 * Returns `true` when the key was handled (the caller may preventDefault).
 */
export function handleTreeKey(
  controller: KeyboardController,
  key: string,
  modifiers: KeyModifiers = {},
  options: { readonly dir?: "ltr" | "rtl" } = {},
): boolean {
  const dir = options.dir ?? controller.dir;
  if (modifiers.isComposing === true || modifiers.keyCode === 229) return false;

  const ctrl = modifiers.ctrl === true || modifiers.meta === true;
  const shift = modifiers.shift === true;
  const alt = modifiers.alt === true;
  const visible = controller.getVisibleIds();
  const focused = controller.getFocusedId();
  const index = focused === null ? -1 : visible.indexOf(focused);
  const moveFocus = (nextIndex: number): boolean => {
    const id = visible[nextIndex];
    if (id === undefined) return false;
    controller.setFocused(id);
    return true;
  };

  if (alt && shift && controller.keyboardReorder === true) {
    return reorder(controller, key, dir);
  }

  const verticalStep = (delta: 1 | -1): number => {
    if (controller.orientation !== "horizontal" || focused === null) {
      return index + delta;
    }
    const siblings = controller.getSiblingIds(focused);
    const at = siblings.indexOf(focused);
    const sibling = at < 0 ? undefined : siblings[at + delta];
    return sibling === undefined ? index + delta : visible.indexOf(sibling);
  };

  if (key === "ArrowDown") {
    if (ctrl) return false;
    const next = verticalStep(1);
    if (shift && controller.selectionMode === "multiple") {
      const id = visible[next];
      if (id === undefined) return false;
      controller.setFocused(id);
      controller.select(id, "toggle");
      return true;
    }
    return moveFocus(next);
  }
  if (key === "ArrowUp") {
    if (ctrl) return false;
    const previous = verticalStep(-1);
    if (shift && controller.selectionMode === "multiple") {
      const id = visible[previous];
      if (id === undefined) return false;
      controller.setFocused(id);
      controller.select(id, "toggle");
      return true;
    }
    return moveFocus(previous);
  }

  if (key === "ArrowRight" || key === "ArrowLeft") {
    const forward = dir === "rtl" ? key === "ArrowLeft" : key === "ArrowRight";
    if (focused === null) return false;
    if (shift) return false;
    if (forward) {
      if (controller.isExpanded(focused)) {
        const next = visible[index + 1];
        if (next === undefined) return false;
        controller.setFocused(next);
        return true;
      }
      controller.expand(focused);
      return true;
    }
    if (controller.isExpanded(focused)) {
      controller.collapse(focused);
      return true;
    }
    const parent = controller.getParentId(focused);
    if (parent === null) return true;
    controller.setFocused(parent);
    return true;
  }

  if (key === "Home" || key === "End") {
    if (shift && ctrl && controller.selectionMode === "multiple") {
      const target = key === "Home" ? visible[0] : visible[visible.length - 1];
      if (target === undefined || focused === null) return false;
      controller.select(target, "range");
      return true;
    }
    if (ctrl || shift) return false;
    return key === "Home" ? moveFocus(0) : moveFocus(visible.length - 1);
  }

  if (key === "Enter") {
    if (ctrl || alt) return false;
    if (focused === null) return false;
    controller.runAction(focused);
    return true;
  }

  if (key === "*") {
    if (focused === null) return false;
    controller.expandSiblings(focused);
    return true;
  }

  if (key === KEY_SPACE) {
    if (focused === null) return false;
    if (shift) {
      if (controller.selectionMode !== "multiple") return false;
      controller.select(focused, "range");
      return true;
    }
    if (controller.checkable) {
      controller.toggleCheck(focused);
      return true;
    }
    if (controller.selectionMode === "multiple") {
      controller.select(focused, "toggle");
      return true;
    }
    if (controller.selectionMode === "single") {
      controller.select(focused, "replace");
      return true;
    }
    return false;
  }

  if (key === "F2") {
    if (focused === null) return false;
    return controller.startRename(focused);
  }

  if (key === "Escape") {
    if (controller.keyboardMove === false) return false;
    // Do not swallow Escape when there is no cut: an outer layer (dialog) owns it.
    if (controller.getCutIds().length === 0) return false;
    controller.clearCut();
    return true;
  }

  if (ctrl && !alt && !shift && key.toLowerCase() === "a") {
    if (controller.selectionMode !== "multiple") return false;
    controller.selectAll();
    return true;
  }

  if (ctrl && !alt && !shift && key.toLowerCase() === "x") {
    if (controller.keyboardMove === false) return false;
    controller.cut();
    return true;
  }

  if (ctrl && !alt && !shift && key.toLowerCase() === "v") {
    if (controller.keyboardMove === false) return false;
    void controller.paste();
    return true;
  }

  return false;
}

function reorder(
  controller: KeyboardController,
  key: string,
  dir: "ltr" | "rtl" | "auto",
): boolean {
  const move = controller.move;
  if (move === undefined) return false;
  const focused = controller.getFocusedId();
  if (focused === null) return false;
  const siblings = controller.getSiblingIds(focused);
  const at = siblings.indexOf(focused);
  if (at < 0) return false;
  const parent = controller.getParentId(focused);

  if (key === "ArrowUp" || key === "ArrowDown") {
    const to = key === "ArrowUp" ? at - 1 : at + 1;
    if (to < 0 || to > siblings.length) return false;
    void move([focused], { parentId: parent, index: to });
    return true;
  }
  const indentKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  const outdentKey = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
  if (key === indentKey) {
    const previous = siblings[at - 1];
    if (previous === undefined) return false;
    void move([focused], {
      parentId: previous,
      index: Number.MAX_SAFE_INTEGER,
    });
    return true;
  }
  if (key === outdentKey) {
    if (parent === null) return false;
    const parentParent = controller.getParentId(parent);
    const parentSiblings = controller.getSiblingIds(parent);
    const parentIndex = parentSiblings.indexOf(parent);
    if (parentIndex < 0) return false;
    void move([focused], { parentId: parentParent, index: parentIndex + 1 });
    return true;
  }
  return false;
}
