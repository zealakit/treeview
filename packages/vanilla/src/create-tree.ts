import { announce as engineAnnounce, createId } from "@zealakit/ui-engine";
import { waitForExit } from "@zealakit/ui-engine/presence";
import {
  attachContextMenu,
  attachRenameInput,
  attachTreeDrag,
  attachTreeInteractions,
  attachTreeRegion,
  createTreeController,
  escapeTreeKey,
  getRowAriaProps,
  getRowDomId,
} from "@zealakit/treeview";
import type {
  TreeContextMenuEvent,
  TreeDragConfig,
  TreeController,
  TreeKey,
  TreeOptions,
  TreeRow,
} from "@zealakit/treeview";

export type VanillaPartName =
  | "indent"
  | "toggle"
  | "checkbox"
  | "label"
  | "status"
  | "action"
  | "rename-input"
  | "rename-error"
  | "drag-handle";

export type VanillaRowContext = {
  readonly part: (name: VanillaPartName, element: HTMLElement) => void;
};

export type VanillaTreeOptions<T> = TreeOptions<T> & {
  readonly onContextMenu?: ((event: TreeContextMenuEvent) => void) | undefined;
  readonly renderRow: (
    row: TreeRow<T>,
    element: HTMLElement,
    ctx: VanillaRowContext,
  ) => void;
  readonly renderEmpty?: ((element: HTMLElement) => void) | undefined;
  readonly draggable?: boolean | TreeDragConfig | undefined;
};

export type VanillaTreeHandle<T> = {
  readonly controller: TreeController<T>;
  readonly refresh: () => void;
  readonly scrollToNode: (
    id: TreeKey,
    options?: {
      readonly align?: "auto" | "start" | "center" | "end";
      readonly focus?: boolean;
    },
  ) => Promise<void>;
  readonly destroy: () => void;
};

const SLOTS: Record<VanillaPartName, string> = {
  indent: "tree-item-indent",
  toggle: "tree-item-toggle",
  checkbox: "tree-item-checkbox",
  label: "tree-item-label",
  status: "tree-item-status",
  action: "tree-item-action",
  "rename-input": "tree-item-rename-input",
  "rename-error": "tree-item-rename-error",
  "drag-handle": "tree-item-drag-handle",
};

type RowEntry<T> = {
  readonly el: HTMLElement;
  readonly contentEl: HTMLDivElement;
  lastRow: TreeRow<T> | null;
  rendered: boolean;
};

/**
 * Programmatic vanilla adapter (`Q-SPEC-6`): `createTree(root, options)` builds
 * keyed rows, nested `role="group"` containers and wires the engine interaction
 * layer. No declarative DOM scanner and no HTML sinks.
 */
export function createTree<T>(
  root: HTMLElement,
  options: VanillaTreeOptions<T>,
): VanillaTreeHandle<T> {
  const controller = createTreeController({
    ...options,
    announce:
      options.announce ??
      ((message, announceOptions) => engineAnnounce(message, announceOptions)),
  });
  const treeId = root.id.length > 0 ? root.id : createId("tree");
  const generatedId = root.id.length === 0;
  const rowElements = new Map<TreeKey, RowEntry<T>>();
  const elementToId = new Map<HTMLElement, TreeKey>();
  const groups = new Map<TreeKey, HTMLElement>();
  const closingTokens = new Map<TreeKey, number>();
  const renameCleanups = new Map<TreeKey, () => void>();
  let emptyElement: HTMLElement | null = null;
  let virtualSpacer: HTMLElement | null = null;
  let virtualInner: HTMLElement | null = null;
  let destroyed = false;
  let refreshing = false;

  root.setAttribute("role", "tree");
  root.id = treeId;
  root.setAttribute("aria-orientation", controller.orientation);
  root.setAttribute("data-orientation", controller.orientation);
  if (controller.dir === "auto") {
    root.removeAttribute("dir");
  } else {
    root.setAttribute("dir", controller.dir);
  }
  if (controller.selectionMode === "multiple") {
    root.setAttribute("aria-multiselectable", "true");
  } else {
    root.removeAttribute("aria-multiselectable");
  }
  if (
    !root.hasAttribute("aria-label") &&
    !root.hasAttribute("aria-labelledby")
  ) {
    console.warn(
      "TreeView: give the tree an aria-label or aria-labelledby so it has an accessible name.",
    );
  }

  const labelIdFor = (id: TreeKey): string =>
    `${treeId}-l-${escapeTreeKey(id)}`;

  const renderRow = (row: TreeRow<T>, contentEl: HTMLElement): void => {
    const labelId = labelIdFor(row.id);
    contentEl.replaceChildren();
    const ctx: VanillaRowContext = {
      part(name, element) {
        element.setAttribute("data-slot", SLOTS[name]);
        if (name === "toggle" || name === "checkbox") {
          element.setAttribute("aria-hidden", "true");
          element.tabIndex = -1;
        }
        if (name === "action") {
          element.tabIndex = -1;
          element.addEventListener("click", (event) => {
            event.stopPropagation();
          });
        }
        if (name === "label") element.id = labelId;
        if (name === "drag-handle") {
          element.setAttribute("data-zealakit-gesture-handle", "treeview");
          element.setAttribute("aria-hidden", "true");
        }
      },
    };
    options.renderRow(row, contentEl, ctx);
  };

  const applyRow = (row: TreeRow<T>, entry: RowEntry<T>): void => {
    const el = entry.el;
    el.id = getRowDomId(treeId, row.id);
    el.setAttribute("data-slot", "tree-item");
    el.style.setProperty("--tree-level", String(row.level));
    el.setAttribute("data-level", String(row.level));
    el.setAttribute("data-selected", row.selected ? "true" : "false");
    el.setAttribute("data-focused", row.focused ? "true" : "false");
    el.setAttribute("data-leaf", row.hasChildren ? "false" : "true");
    if (row.hasChildren) {
      el.setAttribute("data-state", row.expanded ? "open" : "closed");
    } else {
      el.removeAttribute("data-state");
    }
    if (controller.checkable) {
      el.setAttribute("data-checked", row.checked);
    }
    if (row.disabled) el.setAttribute("data-disabled", "true");
    else el.removeAttribute("data-disabled");
    if (row.loadState === "loading") el.setAttribute("data-loading", "true");
    else el.removeAttribute("data-loading");
    if (row.loadState === "error") el.setAttribute("data-error", "true");
    else el.removeAttribute("data-error");
    if (row.cut) el.setAttribute("data-cut", "true");
    else el.removeAttribute("data-cut");
    if (row.pending) el.setAttribute("data-pending", "true");
    else el.removeAttribute("data-pending");
    if (controller.isFilterMatch(row.id)) {
      el.setAttribute("data-filter-match", "true");
    } else {
      el.removeAttribute("data-filter-match");
    }
    if (controller.isFilterAncestor(row.id)) {
      el.setAttribute("data-filter-ancestor", "true");
    } else {
      el.removeAttribute("data-filter-ancestor");
    }

    if (
      !entry.rendered ||
      entry.lastRow === null ||
      entry.lastRow.item !== row.item
    ) {
      renderRow(row, entry.contentEl);
      entry.rendered = true;
    }

    const aria = getRowAriaProps(
      row,
      {
        selectionMode: controller.selectionMode,
        checkable: controller.checkable,
      },
      treeId,
      entry.contentEl.querySelector<HTMLElement>(
        '[data-slot="tree-item-label"]',
      )?.id,
    );
    for (const [name, value] of Object.entries(aria)) {
      if (value === undefined) continue;
      el.setAttribute(name, String(value));
    }
    for (const name of [
      "aria-expanded",
      "aria-selected",
      "aria-checked",
      "aria-disabled",
      "aria-busy",
      "aria-labelledby",
    ]) {
      if (!(name in aria)) el.removeAttribute(name);
    }

    entry.lastRow = row;

    const renaming = controller.getRenamingId() === row.id;
    const existingInput = entry.contentEl.querySelector<HTMLInputElement>(
      '[data-slot="tree-item-rename-input"]',
    );
    if (renaming && existingInput === null) {
      const input = document.createElement("input");
      input.type = "text";
      input.setAttribute("data-slot", "tree-item-rename-input");
      entry.contentEl.append(input);
      const error = controller.getRenameError();
      if (error !== null) {
        const errorId = `${el.id}-error`;
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", errorId);
        const message = document.createElement("span");
        message.id = errorId;
        message.setAttribute("data-slot", "tree-item-rename-error");
        message.textContent = error;
        entry.contentEl.append(message);
      }
      renameCleanups.set(
        row.id,
        attachRenameInput(input, {
          controller,
          onFinished: () => {
            renameCleanups.get(row.id)?.();
            renameCleanups.delete(row.id);
            refresh();
          },
        }),
      );
    } else if (renaming && existingInput !== null) {
      const error = controller.getRenameError();
      const errorId = `${el.id}-error`;
      if (error === null) {
        existingInput.removeAttribute("aria-invalid");
        existingInput.removeAttribute("aria-describedby");
        entry.contentEl
          .querySelector('[data-slot="tree-item-rename-error"]')
          ?.remove();
      } else {
        existingInput.setAttribute("aria-invalid", "true");
        existingInput.setAttribute("aria-describedby", errorId);
        let message = entry.contentEl.querySelector<HTMLElement>(
          '[data-slot="tree-item-rename-error"]',
        );
        if (message === null) {
          message = document.createElement("span");
          message.id = errorId;
          message.setAttribute("data-slot", "tree-item-rename-error");
          entry.contentEl.append(message);
        }
        message.textContent = error;
      }
    } else if (!renaming) {
      const cleanup = renameCleanups.get(row.id);
      if (cleanup !== undefined) {
        cleanup();
        renameCleanups.delete(row.id);
      }
      existingInput?.remove();
      entry.contentEl
        .querySelector('[data-slot="tree-item-rename-error"]')
        ?.remove();
    }
  };

  const groupFor = (id: TreeKey): HTMLElement => {
    const existing = groups.get(id);
    if (existing !== undefined) return existing;
    const group = document.createElement("div");
    group.setAttribute("role", "group");
    group.setAttribute("data-slot", "tree-group");
    groups.set(id, group);
    return group;
  };

  const removeGroup = (id: TreeKey): void => {
    const group = groups.get(id);
    if (group === undefined) return;
    closingTokens.set(id, (closingTokens.get(id) ?? 0) + 1);
    group.remove();
    groups.delete(id);
  };

  const beginClosing = (id: TreeKey, group: HTMLElement): void => {
    const token = (closingTokens.get(id) ?? 0) + 1;
    closingTokens.set(id, token);
    group.setAttribute("data-state", "closing");
    void waitForExit(group).then(() => {
      if (closingTokens.get(id) !== token) return;
      if (controller.isExpanded(id)) return;
      group.remove();
      if (groups.get(id) === group) groups.delete(id);
    });
  };

  const ensureVirtualShell = (): {
    spacer: HTMLElement;
    inner: HTMLElement;
  } => {
    if (virtualSpacer === null) {
      virtualSpacer = document.createElement("div");
      virtualSpacer.setAttribute("data-slot", "tree-virtual-spacer");
      virtualInner = document.createElement("div");
      virtualInner.setAttribute("data-slot", "tree-virtual-inner");
      virtualSpacer.append(virtualInner);
      root.append(virtualSpacer);
    }
    if (virtualInner === null) {
      virtualInner = document.createElement("div");
      virtualInner.setAttribute("data-slot", "tree-virtual-inner");
      virtualSpacer.append(virtualInner);
    }
    return { spacer: virtualSpacer, inner: virtualInner };
  };

  const refreshVirtual = (): void => {
    const { spacer, inner } = ensureVirtualShell();
    const viewport = root.clientHeight > 0 ? root.clientHeight : 400;
    const range = controller.getVirtualRange(root.scrollTop, viewport);
    spacer.style.setProperty("height", `${range.totalSize}px`);
    inner.style.setProperty("transform", `translateY(${range.offsetTop}px)`);
    const wanted = new Set<TreeKey>();
    for (let index = range.start; index < range.end; index += 1) {
      const row = controller.getRowAt(index);
      if (row === null) continue;
      wanted.add(row.id);
      let entry = rowElements.get(row.id);
      if (entry === undefined) {
        const el = document.createElement("div");
        el.setAttribute("role", "treeitem");
        el.tabIndex = -1;
        const contentEl = document.createElement("div");
        contentEl.setAttribute("data-slot", "tree-item-row");
        el.append(contentEl);
        entry = { el, contentEl, lastRow: null, rendered: false };
        rowElements.set(row.id, entry);
        elementToId.set(el, row.id);
      }
      applyRow(row, entry);
      if (entry.el.parentElement !== inner) inner.append(entry.el);
    }
    for (const [id, entry] of rowElements) {
      if (!wanted.has(id)) {
        renameCleanups.get(id)?.();
        renameCleanups.delete(id);
        entry.el.remove();
        elementToId.delete(entry.el);
        rowElements.delete(id);
      }
    }
  };

  let interactions: ReturnType<typeof attachTreeInteractions> | null = null;

  function refresh(): void {
    if (destroyed || refreshing) return;
    refreshing = true;
    try {
      if (controller.virtualize !== undefined) {
        refreshVirtual();
        return;
      }
      const count = controller.getRowCount();
      const visible = new Set(controller.getVisibleIds());

      for (const [id, entry] of rowElements) {
        if (!visible.has(id)) {
          renameCleanups.get(id)?.();
          renameCleanups.delete(id);
          entry.el.remove();
          elementToId.delete(entry.el);
          rowElements.delete(id);
        }
      }
      for (const [id, group] of groups) {
        const entry = rowElements.get(id);
        if (entry === undefined) {
          removeGroup(id);
          continue;
        }
        if (controller.isExpanded(id)) {
          closingTokens.set(id, (closingTokens.get(id) ?? 0) + 1);
          group.setAttribute("data-state", "open");
          continue;
        }
        const animations =
          typeof group.getAnimations === "function"
            ? group.getAnimations()
            : [];
        if (controller.animate && animations.length > 0) {
          if (group.getAttribute("data-state") !== "closing") {
            beginClosing(id, group);
          }
          continue;
        }
        removeGroup(id);
      }

      if (count === 0) {
        if (emptyElement === null) {
          emptyElement = document.createElement("div");
          emptyElement.setAttribute("data-slot", "tree-empty");
          options.renderEmpty?.(emptyElement);
          root.append(emptyElement);
        }
        return;
      }
      if (emptyElement !== null) {
        emptyElement.remove();
        emptyElement = null;
      }

      const cursors = new Map<HTMLElement, HTMLElement | null>();
      const place = (container: HTMLElement, element: HTMLElement): void => {
        const cursor = cursors.get(container) ?? null;
        if (
          element.parentElement !== container ||
          element.previousElementSibling !== cursor
        ) {
          const reference =
            cursor === null
              ? container.firstElementChild
              : cursor.nextElementSibling;
          container.insertBefore(element, reference);
        }
        cursors.set(container, element);
      };

      const stack: { id: TreeKey; depth: number }[] = [];
      for (let index = 0; index < count; index += 1) {
        const row = controller.getRowAt(index);
        if (row === null) continue;
        let entry = rowElements.get(row.id);
        if (entry === undefined) {
          const el = document.createElement("div");
          el.setAttribute("role", "treeitem");
          el.tabIndex = -1;
          const contentEl = document.createElement("div");
          contentEl.setAttribute("data-slot", "tree-item-row");
          el.append(contentEl);
          entry = { el, contentEl, lastRow: null, rendered: false };
          rowElements.set(row.id, entry);
          elementToId.set(el, row.id);
        }
        applyRow(row, entry);

        while (stack.length > 0) {
          const top = stack[stack.length - 1];
          if (top === undefined || top.depth < row.level - 1) break;
          stack.pop();
        }
        if (row.level <= 1) {
          place(root, entry.el);
        } else {
          const parent = stack[stack.length - 1];
          if (parent !== undefined) {
            const group = groupFor(parent.id);
            if (group.parentElement !== rowElements.get(parent.id)?.el) {
              rowElements.get(parent.id)?.el.append(group);
            }
            place(group, entry.el);
          } else {
            place(root, entry.el);
          }
        }
        stack.push({ id: row.id, depth: row.level - 1 });
      }
    } finally {
      refreshing = false;
      interactions?.sync();
    }
  }

  const onVirtualScroll = (): void => {
    if (controller.virtualize !== undefined) refresh();
  };
  root.addEventListener("scroll", onVirtualScroll, { passive: true });
  const resizeObserver =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          if (controller.virtualize !== undefined) refresh();
        })
      : null;
  resizeObserver?.observe(root);

  const unsubscribe = controller.subscribe(refresh);
  interactions = attachTreeInteractions(root, {
    controller,
    getRowElement: (id) => rowElements.get(id)?.el ?? null,
    resolveId: (row) => elementToId.get(row) ?? null,
  });
  const dragConfig =
    options.draggable === true
      ? undefined
      : typeof options.draggable === "object"
        ? options.draggable
        : undefined;
  const dragCleanup =
    options.draggable === undefined || options.draggable === false
      ? null
      : attachTreeDrag(root, {
          controller,
          getRowElement: (id) => rowElements.get(id)?.el ?? null,
          resolveId: (row) => elementToId.get(row) ?? null,
          ...(dragConfig === undefined ? {} : { config: dragConfig }),
          getDir: () =>
            controller.dir === "rtl"
              ? "rtl"
              : controller.dir === "ltr"
                ? "ltr"
                : getComputedStyle(root).direction === "rtl"
                  ? "rtl"
                  : "ltr",
        });

  const contextMenuCleanup =
    options.onContextMenu === undefined
      ? () => undefined
      : attachContextMenu(root, {
          controller,
          getRowElement: (id) => rowElements.get(id)?.el ?? null,
          resolveId: (row) => elementToId.get(row) ?? null,
          onContextMenu: options.onContextMenu,
        });
  const regionCleanup = attachTreeRegion({
    enabled: options.region !== undefined && options.region !== false,
    label:
      typeof options.region === "object" ? options.region.label : undefined,
    element: root,
  });
  refresh();
  interactions.sync();

  return {
    controller,
    refresh() {
      refresh();
      interactions.sync();
    },
    async scrollToNode(id, scrollOptions = {}) {
      await controller.revealNode(id);
      refresh();
      interactions.sync();
      const el = rowElements.get(id)?.el;
      if (el === undefined) return;
      const align = scrollOptions.align ?? "auto";
      const block =
        align === "start"
          ? "start"
          : align === "end"
            ? "end"
            : align === "center"
              ? "center"
              : "nearest";
      el.scrollIntoView?.({ block });
      if (scrollOptions.focus === true) {
        controller.setFocused(id);
        el.focus();
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      unsubscribe();
      root.removeEventListener("scroll", onVirtualScroll);
      resizeObserver?.disconnect();
      virtualSpacer?.remove();
      virtualSpacer = null;
      virtualInner = null;
      interactions.destroy();
      contextMenuCleanup();
      regionCleanup();
      dragCleanup?.destroy();
      for (const cleanup of renameCleanups.values()) cleanup();
      renameCleanups.clear();
      for (const entry of rowElements.values()) entry.el.remove();
      rowElements.clear();
      elementToId.clear();
      for (const group of groups.values()) group.remove();
      groups.clear();
      closingTokens.clear();
      emptyElement?.remove();
      emptyElement = null;
      root.removeAttribute("role");
      root.removeAttribute("aria-orientation");
      root.removeAttribute("data-orientation");
      root.removeAttribute("dir");
      root.removeAttribute("aria-label");
      root.removeAttribute("aria-labelledby");
      root.removeAttribute("aria-multiselectable");
      root.removeAttribute("tabindex");
      if (generatedId) root.removeAttribute("id");
      controller.destroy();
    },
  };
}
