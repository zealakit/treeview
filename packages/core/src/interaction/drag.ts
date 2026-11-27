import { createDragSession, getDropZone } from "@zealakit/ui-engine/drag";
import type {
  DragMoveContext,
  DragStartContext,
} from "@zealakit/ui-engine/drag";
import { readDataTransfer } from "@zealakit/ui-engine/clipboard";
import type { DataTransferPayload } from "@zealakit/ui-engine/clipboard";
import type { TreeController } from "../create-tree-controller.js";
import type { DropTarget, MoveRejection } from "../dnd/types.js";
import type { DropPosition, TreeKey } from "../model/types.js";

export type TreeDragConfig = {
  /** Only start from `[data-slot="tree-item-drag-handle"]` when true. */
  readonly handleOnly?: boolean | undefined;
  /** Pixels of movement before a drag starts. Default 4. */
  readonly threshold?: number | undefined;
  /** Hover time over a collapsed folder's `inside` zone before expanding. */
  readonly autoExpandDelay?: number | undefined;
  readonly onExternalDrop?:
    | ((event: {
        readonly target: DropTarget;
        readonly payload: DataTransferPayload;
        readonly originalEvent: DragEvent;
      }) => void | Promise<void>)
    | undefined;
};

export type TreeDropPreview = {
  readonly targetId: TreeKey;
  readonly zone: DropPosition;
  readonly dropTarget: DropTarget;
  readonly valid: boolean;
  readonly reason: MoveRejection | null;
};

export type AttachTreeDragOptions<T> = {
  readonly controller: TreeController<T>;
  readonly getRowElement: (id: TreeKey) => HTMLElement | null;
  readonly resolveId: (row: HTMLElement) => TreeKey | null;
  readonly config?: TreeDragConfig | undefined;
  readonly getDir?: (() => "ltr" | "rtl") | undefined;
  readonly onPreviewChange?:
    | ((preview: TreeDropPreview | null) => void)
    | undefined;
};

export type TreeDragHandle = {
  readonly destroy: () => void;
};

const EXCLUDED_SLOTS = [
  "tree-item-toggle",
  "tree-item-checkbox",
  "tree-item-action",
  "tree-item-rename-input",
  "tree-item-rename-error",
];

type Hovered = {
  readonly id: TreeKey;
  readonly row: HTMLElement;
  readonly content: HTMLElement;
};

/**
 * Pointer drag and drop on top of the engine drag session. The engine owns the
 * threshold, pointer capture, Escape layer, auto-scroll and click suppression;
 * this module maps pointer positions to tree drop targets and commits moves.
 */
export function attachTreeDrag<T>(
  treeElement: HTMLElement,
  options: AttachTreeDragOptions<T>,
): TreeDragHandle {
  const { controller } = options;
  const config = options.config ?? {};
  const autoExpandDelay = config.autoExpandDelay ?? 500;

  let draggedIds: readonly TreeKey[] = [];
  let started = false;
  let current: TreeDropPreview | null = null;
  let highlighted: HTMLElement | null = null;
  let autoExpandTimer: ReturnType<typeof setTimeout> | null = null;
  let autoExpandId: TreeKey | null = null;

  const clearAutoExpand = (): void => {
    if (autoExpandTimer !== null) clearTimeout(autoExpandTimer);
    autoExpandTimer = null;
    autoExpandId = null;
  };

  const clearHighlight = (): void => {
    if (highlighted !== null) {
      highlighted.removeAttribute("data-drop-position");
      highlighted.removeAttribute("data-drop-valid");
      highlighted = null;
    }
  };

  const clearDragging = (): void => {
    for (const id of draggedIds) {
      options.getRowElement(id)?.removeAttribute("data-dragging");
    }
    treeElement.removeAttribute("data-dragging");
    draggedIds = [];
    started = false;
  };

  const publish = (preview: TreeDropPreview | null): void => {
    current = preview;
    options.onPreviewChange?.(preview);
  };

  const rowContentOf = (row: HTMLElement): HTMLElement => {
    const content = row.querySelector<HTMLElement>(
      '[data-slot="tree-item-row"]',
    );
    return content ?? row;
  };

  const hoveredAt = (x: number, y: number): Hovered | null => {
    const doc = treeElement.ownerDocument;
    if (typeof doc.elementFromPoint === "function") {
      const found = doc.elementFromPoint(x, y);
      if (found instanceof Element) {
        const row = found.closest<HTMLElement>('[role="treeitem"]');
        if (row !== null && treeElement.contains(row)) {
          const id = options.resolveId(row);
          if (id !== null) return { id, row, content: rowContentOf(row) };
        }
      }
    }
    for (const id of controller.getVisibleIds()) {
      const row = options.getRowElement(id);
      if (row === null) continue;
      const content = rowContentOf(row);
      const rect = content.getBoundingClientRect();
      if (
        x >= rect.left &&
        x <= rect.left + rect.width &&
        y >= rect.top &&
        y <= rect.top + rect.height
      ) {
        return { id, row, content };
      }
    }
    return null;
  };

  const targetFor = (id: TreeKey, zone: DropPosition): DropTarget | null => {
    const node = controller.model.nodes.get(id);
    if (node === undefined) return null;
    if (zone === "inside") {
      return { parentId: id, index: node.children?.length ?? 0 };
    }
    const siblings =
      node.parentId === null
        ? controller.model.roots
        : (controller.model.nodes.get(node.parentId)?.children ?? []);
    const at = siblings.indexOf(id);
    return {
      parentId: node.parentId,
      index: zone === "before" ? Math.max(0, at) : at + 1,
    };
  };

  const updatePreview = (context: DragMoveContext): void => {
    if (draggedIds.length === 0) return;
    const hovered = hoveredAt(context.point.x, context.point.y);
    if (hovered === null) {
      clearHighlight();
      clearAutoExpand();
      publish(null);
      return;
    }
    const direction =
      options.getDir?.() ?? (controller.dir === "rtl" ? "rtl" : "ltr");
    const rect = hovered.content.getBoundingClientRect();
    const zone = getDropZone(rect, context.point, {
      axis: controller.orientation === "horizontal" ? "x" : "y",
      inside: true,
      insideRatio: 0.5,
      direction,
    });
    const target = targetFor(hovered.id, zone);
    if (target === null) {
      publish(null);
      return;
    }
    const result = controller.validateMove(draggedIds, target);
    const preview: TreeDropPreview = {
      targetId: hovered.id,
      zone,
      dropTarget: target,
      valid: result.ok,
      reason: result.ok ? null : result.reason,
    };
    if (highlighted !== hovered.row) clearHighlight();
    highlighted = hovered.row;
    hovered.row.setAttribute("data-drop-position", zone);
    hovered.row.setAttribute(
      "data-drop-valid",
      preview.valid ? "true" : "false",
    );
    publish(preview);

    const node = controller.model.nodes.get(hovered.id);
    const expandable =
      node !== undefined &&
      (node.children === null ||
        node.children.length > 0 ||
        controller.canHaveChildren(hovered.id));
    if (
      zone === "inside" &&
      preview.valid &&
      expandable &&
      !controller.isExpanded(hovered.id) &&
      autoExpandDelay > 0
    ) {
      if (autoExpandId !== hovered.id) {
        clearAutoExpand();
        autoExpandId = hovered.id;
        autoExpandTimer = setTimeout(() => {
          autoExpandTimer = null;
          if (autoExpandId === hovered.id) controller.expand(hovered.id);
        }, autoExpandDelay);
      }
    } else {
      clearAutoExpand();
    }
  };

  const onPress = (context: DragStartContext): boolean => {
    if (controller.getRenamingId() !== null) return false;
    const target = context.target;
    if (!(target instanceof Element)) return false;
    for (const slot of EXCLUDED_SLOTS) {
      if (target.closest(`[data-slot="${slot}"]`) !== null) return false;
    }
    if (
      config.handleOnly === true &&
      target.closest('[data-slot="tree-item-drag-handle"]') === null
    ) {
      return false;
    }
    const row = target.closest<HTMLElement>('[role="treeitem"]');
    if (row === null || !treeElement.contains(row)) return false;
    const id = options.resolveId(row);
    if (id === null) return false;
    if (controller.isDisabled(id) || !controller.canDrag(id)) return false;
    return true;
  };

  const onStart = (context: DragStartContext): void => {
    const target = context.target;
    if (!(target instanceof Element)) return;
    const row = target.closest<HTMLElement>('[role="treeitem"]');
    if (row === null) return;
    const id = options.resolveId(row);
    if (id === null) return;
    const selected = controller.getSelectedIds();
    draggedIds =
      controller.isSelected(id) && selected.length > 1 ? [...selected] : [id];
    started = true;
    treeElement.setAttribute("data-dragging", "true");
    for (const dragged of draggedIds) {
      options.getRowElement(dragged)?.setAttribute("data-dragging", "true");
    }
  };

  const cancel = (): void => {
    const wasStarted = started;
    clearAutoExpand();
    clearHighlight();
    publish(null);
    clearDragging();
    controller.clearDragState();
    if (wasStarted) controller.announce(controller.messages.dragCancelled());
  };

  const onEnd = (): void => {
    const preview = current;
    clearAutoExpand();
    clearHighlight();
    publish(null);
    const ids = [...draggedIds];
    clearDragging();
    if (preview !== null && preview.valid) {
      void controller.move(ids, preview.dropTarget, "pointer");
    }
  };

  const session = createDragSession(treeElement, {
    ...(config.threshold === undefined ? {} : { threshold: config.threshold }),
    autoScroll: {
      axis: controller.orientation === "horizontal" ? "x" : "y",
    },
    onPress,
    onStart,
    onMove: updatePreview,
    onEnd,
    onCancel: cancel,
  });

  const external = config.onExternalDrop;
  const onDragOver = (event: DragEvent): void => {
    if (external === undefined) return;
    event.preventDefault();
  };
  const onDrop = (event: DragEvent): void => {
    if (external === undefined) return;
    const hovered = hoveredAt(event.clientX, event.clientY);
    if (hovered === null) return;
    const rect = hovered.content.getBoundingClientRect();
    const zone = getDropZone(
      rect,
      { x: event.clientX, y: event.clientY },
      {
        axis: controller.orientation === "horizontal" ? "x" : "y",
        inside: true,
        insideRatio: 0.5,
        direction:
          options.getDir?.() ?? (controller.dir === "rtl" ? "rtl" : "ltr"),
      },
    );
    const target = targetFor(hovered.id, zone);
    if (target === null) return;
    event.preventDefault();
    const payload = readDataTransfer(event.dataTransfer);
    void external({ target, payload, originalEvent: event });
  };
  if (external !== undefined) {
    treeElement.addEventListener("dragover", onDragOver);
    treeElement.addEventListener("drop", onDrop);
  }

  return {
    destroy() {
      clearAutoExpand();
      clearHighlight();
      clearDragging();
      current = null;
      session.destroy();
      treeElement.removeEventListener("dragover", onDragOver);
      treeElement.removeEventListener("drop", onDrop);
    },
  };
}
