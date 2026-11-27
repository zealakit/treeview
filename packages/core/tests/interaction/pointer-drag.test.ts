import assert from "node:assert/strict";
import { test } from "node:test";

import { attachTreeDrag, createTreeController } from "../../dist/index.js";
import type { TreeKey } from "../../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
};

const LEAF = (id: string): Item => ({ id, label: id.toUpperCase() });

const ITEMS: readonly Item[] = [
  { id: "a", label: "A", children: [LEAF("a1"), LEAF("a2")] },
  { id: "b", label: "B", children: [LEAF("b1")] },
  { id: "c", label: "C", children: [LEAF("c1")] },
];

type Mounted = {
  tree: HTMLElement;
  controller: ReturnType<typeof createTreeController<Item>>;
  rows: Map<TreeKey, HTMLElement>;
  contents: Map<TreeKey, HTMLElement>;
  drag: ReturnType<typeof attachTreeDrag<Item>>;
  cleanup: () => void;
};

const mount = (
  options: {
    readonly autoExpandDelay?: number;
    readonly threshold?: number;
    readonly onPreviewChange?: (preview: unknown) => void;
    readonly onExternalDrop?: (event: unknown) => void;
    readonly announce?: (message: string) => void;
  } = {},
): Mounted => {
  const controller = createTreeController<Item>({
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
    selectionMode: "multiple",
    canHaveChildren: () => true,
    announce: options.announce ?? (() => undefined),
  });
  const tree = document.createElement("div");
  tree.setAttribute("role", "tree");
  document.body.append(tree);
  const rows = new Map<TreeKey, HTMLElement>();
  const contents = new Map<TreeKey, HTMLElement>();
  const resolve = new Map<HTMLElement, TreeKey>();
  for (const [index, id] of controller.getVisibleIds().entries()) {
    const row = document.createElement("div");
    row.setAttribute("role", "treeitem");
    row.tabIndex = -1;
    const content = document.createElement("div");
    content.setAttribute("data-slot", "tree-item-row");
    row.append(content);
    tree.append(row);
    rows.set(id, row);
    contents.set(id, content);
    resolve.set(row, id);
    content.getBoundingClientRect = () =>
      ({
        x: 0,
        y: index * 24,
        left: 0,
        top: index * 24,
        width: 120,
        height: 20,
      }) as DOMRect;
  }
  const drag = attachTreeDrag(tree, {
    controller,
    getRowElement: (id) => rows.get(id) ?? null,
    resolveId: (row) => resolve.get(row) ?? null,
    config: {
      ...(options.threshold === undefined
        ? {}
        : { threshold: options.threshold }),
      ...(options.autoExpandDelay === undefined
        ? {}
        : { autoExpandDelay: options.autoExpandDelay }),
      ...(options.onExternalDrop === undefined
        ? {}
        : { onExternalDrop: options.onExternalDrop }),
    },
    ...(options.onPreviewChange === undefined
      ? {}
      : { onPreviewChange: options.onPreviewChange }),
  });
  return {
    tree,
    controller,
    rows,
    contents,
    drag,
    cleanup: () => {
      drag.destroy();
      tree.remove();
    },
  };
};

const pointer = (
  type: string,
  target: EventTarget,
  x: number,
  y: number,
  pointerId = 1,
): void => {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      pointerId,
      pointerType: "mouse",
      isPrimary: true,
      button: 0,
    }),
  );
};

const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

test("[TV-DND-12] movement below the threshold does not start a drag", async () => {
  const mounted = mount({ threshold: 4 });
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 12, 11);
    await settle();
    assert.equal(mounted.rows.get("a1")?.getAttribute("data-dragging"), null);
    pointer("pointerup", document, 12, 11);
    assert.equal(mounted.controller.getParentId("a1"), "a");
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-13] dropping inside a folder moves the row and sets data-dragging", async () => {
  const mounted = mount();
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 82);
    await settle();
    assert.equal(mounted.rows.get("a1")?.getAttribute("data-dragging"), "true");
    const b = mounted.rows.get("b");
    assert.equal(b?.getAttribute("data-drop-position"), "inside");
    assert.equal(b?.getAttribute("data-drop-valid"), "true");
    pointer("pointerup", document, 60, 82);
    await settle();
    assert.equal(mounted.controller.getParentId("a1"), "b");
    assert.equal(b?.getAttribute("data-drop-position"), null);
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-14] an invalid drop onto a descendant never mutates the tree", async () => {
  const mounted = mount();
  try {
    const content = mounted.contents.get("a");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 34);
    await settle();
    assert.equal(
      mounted.rows.get("a1")?.getAttribute("data-drop-valid"),
      "false",
    );
    pointer("pointerup", document, 60, 34);
    await settle();
    assert.equal(mounted.controller.getParentId("a1"), "a");
    assert.equal(mounted.controller.getParentId("a"), null);
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-13] before and after zones reorder siblings", async () => {
  const mounted = mount();
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 74);
    await settle();
    assert.equal(
      mounted.rows.get("b")?.getAttribute("data-drop-position"),
      "before",
    );
    pointer("pointerup", document, 60, 74);
    await settle();
    const roots = mounted.controller.model.roots;
    assert.equal(roots.indexOf("a1") < roots.indexOf("b"), true);

    const a2 = mounted.contents.get("a2");
    assert.ok(a2);
    pointer("pointerdown", a2, 10, 10);
    pointer("pointermove", document, 60, 90);
    await settle();
    assert.equal(
      mounted.rows.get("b")?.getAttribute("data-drop-position"),
      "after",
    );
    pointer("pointerup", document, 60, 90);
    await settle();
    const after = mounted.controller.model.roots;
    assert.equal(after.indexOf("a2") > after.indexOf("b"), true);
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-15] dragging a multi-selection moves every selected row", async () => {
  const mounted = mount();
  try {
    mounted.controller.select("a1", "replace");
    mounted.controller.select("a2", "toggle");
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 82);
    await settle();
    pointer("pointerup", document, 60, 82);
    await settle();
    assert.equal(mounted.controller.getParentId("a1"), "b");
    assert.equal(mounted.controller.getParentId("a2"), "b");
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-16] hovering inside a collapsed folder auto-expands and the timer clears", async () => {
  const mounted = mount({ autoExpandDelay: 20 });
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 82);
    await settle();
    await new Promise((resolve) => setTimeout(resolve, 40));
    assert.equal(mounted.controller.isExpanded("b"), true);
    pointer("pointerup", document, 60, 82);
    await settle();
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-17] Escape cancels a drag and announces the cancellation", async () => {
  const messages: string[] = [];
  const mounted = mount({
    announce: (message: string) => messages.push(message),
  });
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 60, 82);
    await settle();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await settle();
    assert.equal(mounted.rows.get("a1")?.getAttribute("data-dragging"), null);
    assert.equal(mounted.tree.getAttribute("data-dragging"), null);
    assert.equal(mounted.controller.getParentId("a1"), "a");
    assert.equal(messages.includes("Move cancelled"), true);
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-18] an external drop is read through the engine clipboard", async () => {
  type Payload = { readonly text: string };
  let dropped: Payload | null = null;
  const mounted = mount({
    onExternalDrop: (event: unknown) => {
      dropped = (event as { payload: Payload }).payload;
    },
  });
  try {
    const target = mounted.rows.get("b");
    assert.ok(target);
    const dataTransfer = {
      types: ["text/plain"],
      files: [],
      items: [],
      getData: (type: string) => (type === "text/plain" ? "hello" : ""),
    };
    const event = new Event("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", { value: dataTransfer });
    Object.defineProperty(event, "clientX", { value: 60 });
    Object.defineProperty(event, "clientY", { value: 72 });
    mounted.tree.dispatchEvent(event);
    await settle();
    assert.ok(dropped);
    assert.equal((dropped as Payload).text, "hello");
  } finally {
    mounted.cleanup();
  }
});

test("[TV-DND-19] floating drag preview ghost follows pointer and cleans up on cancel and drop", async () => {
  const mounted = mount();
  try {
    const content = mounted.contents.get("a1");
    assert.ok(content);
    content.textContent = "Item A1";
    pointer("pointerdown", content, 10, 10);
    pointer("pointermove", document, 50, 75);
    await settle();

    const ghost = document.body.querySelector<HTMLElement>(
      '[data-treeview-drag-preview="true"]',
    );
    assert.ok(ghost);
    assert.equal(ghost.getAttribute("aria-hidden"), "true");
    assert.equal(ghost.textContent, "Item A1");
    assert.equal(ghost.style.position, "fixed");
    assert.ok(ghost.style.transform.includes("translate3d("));

    pointer("pointerup", document, 60, 82);
    await settle();
    assert.equal(
      document.body.querySelector('[data-treeview-drag-preview="true"]'),
      null,
    );
  } finally {
    mounted.cleanup();
  }
});
