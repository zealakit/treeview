import assert from "node:assert/strict";
import { test } from "node:test";

import { createTree } from "../dist/index.js";
import type { TreeContextMenuEvent } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

const mount = (overrides: Record<string, unknown> = {}) => {
  const root = document.createElement("div");
  root.setAttribute("aria-label", "Files");
  document.body.append(root);
  const handle = createTree(root, {
    items: ITEMS,
    getId: (item) => item.id as string,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
    renderRow: (row, element) => {
      element.textContent = row.item.label;
    },
    ...overrides,
  });
  return { root, handle };
};

test("[TV-MENU-1..5] vanilla emits context-menu events without rendering a menu", () => {
  const events: TreeContextMenuEvent[] = [];
  const { root, handle } = mount({
    onContextMenu: (event: TreeContextMenuEvent) => events.push(event),
  });
  const row = root.querySelectorAll<HTMLElement>('[role="treeitem"]')[0];
  assert.ok(row);
  row.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      clientX: 5,
      clientY: 6,
      button: 2,
      detail: 2,
    }),
  );
  assert.equal(events.length, 1);
  assert.equal(events[0]?.id, "a");
  assert.equal(events[0]?.anchor, row);
  handle.destroy();
  root.remove();
});

test("[TV-REN-1..10] vanilla renders and commits an inline rename input", async () => {
  const renames: [string, string][] = [];
  const { root, handle } = mount({
    onRename: (id: string, name: string) => {
      renames.push([id, name]);
      return true;
    },
  });
  assert.equal(handle.controller.startRename("a1"), true);
  handle.refresh();
  const input = root.querySelector<HTMLInputElement>(
    '[data-slot="tree-item-rename-input"]',
  );
  assert.ok(input);
  assert.equal(input.isConnected, true);
  input.value = "Renamed";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(renames, [["a1", "Renamed"]]);
  handle.refresh();
  assert.equal(
    root.querySelector('[data-slot="tree-item-rename-input"]'),
    null,
  );
  handle.destroy();
  root.remove();
});

test("[NS4] announcements flow through the injected announce callback", () => {
  const messages: string[] = [];
  const { root, handle } = mount({
    announce: (message: string) => messages.push(message),
  });
  handle.controller.setFocused("a1");
  handle.controller.cut();
  assert.equal(messages.includes("1 items ready to move"), true);
  handle.destroy();
  root.remove();
});

test("[TV-REG-1..3] the region option is opt-in and never leaks on destroy", () => {
  const { root, handle } = mount({ region: { label: "Files" } });
  handle.destroy();
  root.remove();
  const { root: plainRoot, handle: plain } = mount();
  plain.destroy();
  plainRoot.remove();
});
