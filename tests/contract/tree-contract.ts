import assert from "node:assert/strict";
import { test } from "node:test";
import type { TreeController } from "../../packages/core/dist/index.js";

export type ContractItem = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly ContractItem[];
  readonly disabled?: boolean;
  readonly lazy?: boolean;
};

export type ContractMountOptions = {
  readonly items: readonly ContractItem[];
  readonly defaultExpanded?: readonly string[];
  readonly selectionMode?: "none" | "single" | "multiple";
  readonly checkable?: boolean;
  readonly onRename?: (id: string, name: string) => boolean;
  readonly validateName?: (name: string) => string | null;
  readonly draggable?: boolean;
  readonly filterQuery?: string;
  readonly loadChildren?: (id: string) => Promise<readonly ContractItem[]>;
  readonly onContextMenu?: (event: {
    id: string;
    ids: readonly string[];
  }) => void;
};

export type MountedTree = {
  readonly container: HTMLElement;
  readonly controller: TreeController<ContractItem>;
  readonly getRow: (id: string) => HTMLElement | null;
  readonly rerender: () => Promise<void>;
  readonly cleanup: () => Promise<void>;
};

export type ContractDriver = {
  readonly mount: (options: ContractMountOptions) => Promise<MountedTree>;
};

const ITEMS: readonly ContractItem[] = [
  {
    id: "a",
    label: "Alpha",
    children: [
      { id: "a1", label: "Báo cáo" },
      { id: "a2", label: "Đơn" },
      { id: "a3", label: "Off", disabled: true },
    ],
  },
  { id: "b", label: "Beta", children: [{ id: "b1", label: "Beta one" }] },
];

const key = (
  target: HTMLElement | null,
  name: string,
  init: KeyboardEventInit = {},
): void => {
  assert.ok(target);
  target.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
};

const attr = (element: Element | null, name: string): string | null =>
  element === null ? null : element.getAttribute(name);

const treeRoot = (container: HTMLElement): HTMLElement | null =>
  container.getAttribute("role") === "tree"
    ? container
    : container.querySelector<HTMLElement>('[role="tree"]');

/** The cross-adapter contract (`TV-CT-1..10`); every adapter runs the same list. */
export function runTreeContractSuite(
  name: string,
  driver: ContractDriver,
): void {
  test(`[TV-CT-1] ${name}: initial ARIA and nested groups`, async () => {
    const tree = await driver.mount({ items: ITEMS, defaultExpanded: ["a"] });
    try {
      const root = treeRoot(tree.container);
      assert.ok(root);
      const a = tree.getRow("a");
      assert.equal(attr(a, "aria-level"), "1");
      assert.equal(attr(a, "aria-posinset"), "1");
      assert.equal(attr(a, "aria-setsize"), "2");
      assert.equal(attr(a, "aria-expanded"), "true");
      const a1 = tree.getRow("a1");
      assert.equal(attr(a1, "aria-expanded"), null);
      assert.equal(attr(a1, "aria-level"), "2");
      const group = a?.querySelector('[role="group"]');
      assert.ok(group);
      assert.equal(attr(group, "aria-label"), null);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-2] ${name}: expand and collapse through pointer and keyboard`, async () => {
    const tree = await driver.mount({ items: ITEMS });
    try {
      const a = tree.getRow("a");
      const toggle = a?.querySelector<HTMLElement>(
        '[data-slot="tree-item-toggle"]',
      );
      assert.ok(toggle);
      toggle.click();
      await tree.rerender();
      assert.equal(attr(tree.getRow("a"), "aria-expanded"), "true");
      assert.ok(tree.getRow("a1"));
      tree.getRow("a")?.focus();
      key(tree.getRow("a"), "ArrowLeft");
      await tree.rerender();
      assert.equal(attr(tree.getRow("a"), "aria-expanded"), "false");
      assert.equal(tree.getRow("a1"), null);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-3] ${name}: multiple selection with aria-selected`, async () => {
    const tree = await driver.mount({
      items: ITEMS,
      defaultExpanded: ["a"],
      selectionMode: "multiple",
    });
    try {
      const root = treeRoot(tree.container);
      assert.equal(attr(root, "aria-multiselectable"), "true");
      tree
        .getRow("a1")
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await tree.rerender();
      assert.equal(attr(tree.getRow("a1"), "aria-selected"), "true");
      tree
        .getRow("a2")
        ?.dispatchEvent(
          new MouseEvent("click", { bubbles: true, ctrlKey: true }),
        );
      await tree.rerender();
      assert.deepEqual(tree.controller.getSelectedIds(), ["a1", "a2"]);
      tree.getRow("a1")?.focus();
      key(tree.getRow("a1"), "a", { ctrlKey: true });
      await tree.rerender();
      assert.ok(tree.controller.getSelectedIds().includes("b1"));
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-4] ${name}: tri-state checks expose aria-checked and no aria-selected`, async () => {
    const tree = await driver.mount({
      items: ITEMS,
      defaultExpanded: ["a"],
      checkable: true,
    });
    try {
      const a = tree.getRow("a");
      assert.equal(attr(a, "aria-checked"), "false");
      assert.equal(attr(a, "aria-selected"), null);
      const checkbox = tree
        .getRow("a1")
        ?.querySelector<HTMLElement>('[data-slot="tree-item-checkbox"]');
      assert.ok(checkbox);
      checkbox.click();
      await tree.rerender();
      assert.equal(attr(tree.getRow("a1"), "aria-checked"), "true");
      assert.equal(attr(tree.getRow("a"), "aria-checked"), "mixed");
      assert.equal(
        tree.getRow("a")?.getAttribute("data-checked"),
        "indeterminate",
      );
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-5] ${name}: APG arrows, roving tabindex and Vietnamese typeahead`, async () => {
    const tree = await driver.mount({ items: ITEMS, defaultExpanded: ["a"] });
    try {
      const root = treeRoot(tree.container);
      assert.ok(root);
      tree.getRow("a")?.focus();
      key(tree.getRow("a"), "ArrowDown");
      await tree.rerender();
      assert.equal(tree.controller.getFocusedId(), "a1");
      key(root, "b");
      key(root, "a");
      key(root, "o");
      await tree.rerender();
      assert.equal(tree.controller.getFocusedId(), "a1");
      const zero = [
        ...tree.container.querySelectorAll<HTMLElement>('[role="treeitem"]'),
      ].filter((row) => row.tabIndex === 0);
      assert.ok(zero.length <= 1);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-9] ${name}: keyboard cut and paste move a node`, async () => {
    const tree = await driver.mount({ items: ITEMS, defaultExpanded: ["a"] });
    try {
      tree.getRow("a1")?.focus();
      key(tree.getRow("a1"), "x", { ctrlKey: true });
      await tree.rerender();
      assert.equal(tree.getRow("a1")?.getAttribute("data-cut"), "true");
      tree.getRow("b")?.focus();
      key(tree.getRow("b"), "v", { ctrlKey: true });
      await tree.rerender();
      assert.equal(tree.controller.getParentId("a1"), "b");
      assert.notEqual(tree.getRow("a1")?.getAttribute("data-cut"), "true");
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-10] ${name}: an empty tree stays tabbable`, async () => {
    const tree = await driver.mount({ items: [] });
    try {
      const root = treeRoot(tree.container);
      assert.ok(root);
      await tree.rerender();
      assert.equal(root.tabIndex, 0);
      assert.ok(tree.container.querySelector('[data-slot="tree-empty"]'));
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-13] ${name}: filtering flags matches and ancestors`, async () => {
    const tree = await driver.mount({
      items: ITEMS,
      defaultExpanded: ["a"],
      filterQuery: "bao",
    });
    try {
      await tree.rerender();
      const root = treeRoot(tree.container);
      const matched = root?.querySelector('[data-filter-match="true"]');
      assert.ok(matched);
      const ancestor = root?.querySelector('[data-filter-ancestor="true"]');
      assert.ok(ancestor);
      assert.equal(
        tree.container.querySelector('[data-slot="tree-item"]'),
        ancestor,
      );
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-12] ${name}: pointer drag moves a row and an invalid drop is rejected`, async () => {
    const tree = await driver.mount({
      items: ITEMS,
      defaultExpanded: ["a", "b"],
      draggable: true,
    });
    const originalElementFromPoint = document.elementFromPoint;
    try {
      document.elementFromPoint = () => null;
      const a1 = tree.getRow("a1");
      const b = tree.getRow("b");
      const a = tree.getRow("a");
      assert.ok(a1 && b && a);
      const contentOf = (row: HTMLElement) =>
        row.querySelector<HTMLElement>('[data-slot="tree-item-row"]') ?? row;
      const rect = (top: number) =>
        ({ x: 0, y: top, left: 0, top, width: 120, height: 20 }) as DOMRect;
      contentOf(a1).getBoundingClientRect = () => rect(0);
      contentOf(b).getBoundingClientRect = () => rect(40);
      contentOf(a).getBoundingClientRect = () => rect(0);

      const pointer = (
        type: string,
        target: EventTarget,
        x: number,
        y: number,
      ): void => {
        target.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
            button: 0,
          }),
        );
      };

      pointer("pointerdown", contentOf(a1), 10, 10);
      pointer("pointermove", document, 50, 50);
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(b.getAttribute("data-drop-position"), "inside");
      pointer("pointerup", document, 50, 50);
      await new Promise((resolve) => setTimeout(resolve, 40));
      await tree.rerender();
      assert.equal(tree.controller.getParentId("a1"), "b");

      const a2 = tree.getRow("a2");
      assert.ok(a2);
      contentOf(a).getBoundingClientRect = () => rect(0);
      contentOf(a2).getBoundingClientRect = () => rect(40);
      pointer("pointerdown", contentOf(a), 10, 10);
      pointer("pointermove", document, 50, 50);
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(a2.getAttribute("data-drop-valid"), "false");
      pointer("pointerup", document, 50, 50);
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(tree.controller.getParentId("a"), null);

      const moved = tree.getRow("a1");
      assert.ok(moved);
      contentOf(moved).getBoundingClientRect = () => rect(0);
      pointer("pointerdown", contentOf(moved), 10, 10);
      pointer("pointermove", document, 50, 50);
      await new Promise((resolve) => setTimeout(resolve, 40));
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 40));
      assert.equal(moved.getAttribute("data-dragging"), null);
      assert.equal(tree.controller.getParentId("a1"), "b");
    } finally {
      document.elementFromPoint = originalElementFromPoint;
      await tree.cleanup();
    }
  });

  test(`[TV-CT-11] ${name}: tree-item-row wraps content and precedes the nested group`, async () => {
    const tree = await driver.mount({ items: ITEMS, defaultExpanded: ["a"] });
    try {
      const root = treeRoot(tree.container);
      assert.equal(attr(root, "aria-orientation"), "vertical");
      assert.equal(attr(root, "data-orientation"), "vertical");
      const item = tree.getRow("a");
      assert.ok(item);
      const direct = [...(item.children ?? [])].map(
        (child) =>
          child.getAttribute("data-slot") ?? child.getAttribute("role"),
      );
      assert.equal(direct[0], "tree-item-row");
      assert.equal(direct[1], "tree-group");
      const rowContent = item.querySelector(
        ':scope > [data-slot="tree-item-row"]',
      );
      assert.ok(rowContent);
      const label = rowContent.querySelector('[data-slot="tree-item-label"]');
      assert.ok(label);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-6] ${name}: lazy branches load and expose aria-busy`, async () => {
    const tree = await driver.mount({
      items: [
        { id: "lazy", label: "Lazy", lazy: true },
        { id: "z", label: "Z" },
      ],
      loadChildren: async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
        return [{ id: "l1", label: "Loaded one" }];
      },
    });
    try {
      tree.controller.expand("lazy");
      await tree.rerender();
      assert.equal(attr(tree.getRow("lazy"), "aria-busy"), "true");
      await new Promise((resolve) => setTimeout(resolve, 60));
      await tree.rerender();
      assert.ok(tree.getRow("l1"));
      assert.equal(attr(tree.getRow("lazy"), "aria-busy"), null);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-8] ${name}: context menu emits the row id`, async () => {
    const events: string[] = [];
    const tree = await driver.mount({
      items: ITEMS,
      onContextMenu: (event) => events.push(event.id),
    });
    try {
      tree.getRow("a")?.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          button: 2,
          detail: 2,
          clientX: 5,
          clientY: 6,
        }),
      );
      await tree.rerender();
      assert.deepEqual(events, ["a"]);
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-7a] ${name}: failed validation keeps the rename input bound, then a valid Enter commits`, async () => {
    const renames: [string, string][] = [];
    const tree = await driver.mount({
      items: ITEMS,
      onRename: (id, value) => {
        renames.push([id, value]);
        return true;
      },
      validateName: (value) => (value === "bad" ? "Name is not allowed" : null),
    });
    try {
      assert.equal(tree.controller.startRename("a"), true);
      await tree.rerender();
      const input = tree.container.querySelector<HTMLInputElement>(
        '[data-slot="tree-item-rename-input"]',
      );
      assert.ok(input);
      input.value = "bad";
      key(input, "Enter");
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tree.rerender();

      assert.equal(tree.controller.getRenamingId(), "a");
      assert.equal(input.isConnected, true);
      assert.equal(attr(input, "aria-invalid"), "true");
      assert.ok(attr(input, "aria-describedby"));
      assert.equal(document.activeElement, input);
      assert.deepEqual(renames, []);

      input.value = "Valid name";
      key(input, "Enter");
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tree.rerender();

      assert.deepEqual(renames, [["a", "Valid name"]]);
      assert.equal(tree.controller.getRenamingId(), null);
      assert.equal(document.activeElement, tree.getRow("a"));
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-7c] ${name}: Enter and Escape both return focus to the owning row`, async () => {
    const tree = await driver.mount({
      items: ITEMS,
      onRename: () => true,
    });
    try {
      assert.equal(tree.controller.startRename("a"), true);
      await tree.rerender();
      const input = tree.container.querySelector<HTMLInputElement>(
        '[data-slot="tree-item-rename-input"]',
      );
      assert.ok(input);
      input.value = "Commit focus";
      key(input, "Enter");
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tree.rerender();
      assert.equal(document.activeElement, tree.getRow("a"));

      assert.equal(tree.controller.startRename("b"), true);
      await tree.rerender();
      const escaped = tree.container.querySelector<HTMLInputElement>(
        '[data-slot="tree-item-rename-input"]',
      );
      assert.ok(escaped);
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tree.rerender();
      assert.equal(tree.controller.getRenamingId(), null);
      assert.equal(document.activeElement, tree.getRow("b"));
    } finally {
      await tree.cleanup();
    }
  });

  test(`[TV-CT-7] ${name}: inline rename commits and validates`, async () => {
    const renames: [string, string][] = [];
    const tree = await driver.mount({
      items: ITEMS,
      onRename: (id, value) => {
        renames.push([id, value]);
        return true;
      },
    });
    try {
      assert.equal(tree.controller.startRename("a"), true);
      await tree.rerender();
      const input = tree.container.querySelector<HTMLInputElement>(
        '[data-slot="tree-item-rename-input"]',
      );
      assert.ok(input);
      input.value = "Renamed";
      key(input, "Enter");
      await new Promise((resolve) => setTimeout(resolve, 0));
      await tree.rerender();
      assert.deepEqual(renames, [["a", "Renamed"]]);
    } finally {
      await tree.cleanup();
    }
  });
}
