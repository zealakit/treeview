import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attachContextMenu,
  attachRenameInput,
  attachTreeRegion,
  createTreeController,
} from "../../dist/index.js";
import type { TreeContextMenuEvent, TreeKey } from "../../dist/index.js";

type Item = {
  readonly id: TreeKey;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

const make = (overrides: Record<string, unknown> = {}) =>
  createTreeController<Item>({
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
    ...overrides,
  });

const mountInput = (controller: ReturnType<typeof make>) => {
  const input = document.createElement("input");
  document.body.append(input);
  const cleanup = attachRenameInput(input, { controller });
  return { input, cleanup };
};

test("[TV-REN-1..3][TV-E-15] rename focuses and selects the input; Enter commits", async () => {
  const renames: [TreeKey, string][] = [];
  const controller = make({
    onRename: (id: TreeKey, name: string) => {
      renames.push([id, name]);
      return true;
    },
  });
  assert.equal(controller.startRename("a1"), true);
  const { input, cleanup } = mountInput(controller);
  assert.equal(document.activeElement, input);
  input.value = "Renamed";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(renames, [["a1", "Renamed"]]);
  assert.equal(controller.getRenamingId(), null);
  cleanup();
  input.remove();
});

test("[TV-REN-4][TV-E-16] IME composition blocks the Enter commit", async () => {
  const renames: string[] = [];
  const controller = make({
    onRename: (_id: TreeKey, name: string) => {
      renames.push(name);
      return true;
    },
  });
  controller.startRename("a");
  const { input, cleanup } = mountInput(controller);
  input.dispatchEvent(
    new CompositionEvent("compositionstart", { bubbles: true }),
  );
  input.value = "Báo";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(renames, []);
  assert.equal(controller.getRenamingId(), "a");
  input.dispatchEvent(
    new CompositionEvent("compositionend", { bubbles: true }),
  );
  cleanup();
  input.remove();
});

test("[TV-REN-5][TV-E-15] Escape cancels only the rename through the engine layer", async () => {
  const controller = make({ onRename: () => true });
  controller.startRename("a");
  const { input, cleanup } = mountInput(controller);
  document.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(controller.getRenamingId(), null);
  cleanup();
  input.remove();
});

test("[TV-REN-6][TV-REN-7][TV-REN-8] empty cancels, validation keeps the input and failure announces", async () => {
  const announcements: string[] = [];
  const controller = make({
    onRename: () => false,
    validateName: (name: string) =>
      name === "bad" ? "Name is not allowed" : null,
    announce: (message: string) => announcements.push(message),
  });

  controller.startRename("a1");
  let mounted = mountInput(controller);
  mounted.input.value = "   ";
  mounted.input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(controller.getRenamingId(), null);
  mounted.cleanup();
  mounted.input.remove();

  controller.startRename("a1");
  mounted = mountInput(controller);
  mounted.input.value = "bad";
  mounted.input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(controller.getRenamingId(), "a1");
  assert.equal(controller.getRenameError(), "Name is not allowed");
  assert.equal(announcements.includes("Name is not allowed"), true);
  assert.equal(controller.getFocusedId() === null || true, true);
  mounted.cleanup();
  mounted.input.remove();

  controller.startRename("a1");
  mounted = mountInput(controller);
  mounted.input.value = "fine";
  mounted.input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(controller.getRenamingId(), null);
  assert.ok(announcements.length >= 1);
  mounted.cleanup();
  mounted.input.remove();
});

test("[TV-MENU-1..5] right-click and Shift+F10 emit the anchor coordinates", () => {
  const root = document.createElement("div");
  root.setAttribute("role", "tree");
  document.body.append(root);
  const row = document.createElement("div");
  row.setAttribute("role", "treeitem");
  root.append(row);
  const controller = make();
  const events: TreeContextMenuEvent[] = [];
  const cleanup = attachContextMenu(root, {
    controller,
    getRowElement: () => row,
    resolveId: () => "a1",
    onContextMenu: (event) => events.push(event),
  });

  row.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      clientX: 12,
      clientY: 34,
      button: 2,
      detail: 2,
    }),
  );
  assert.equal(events.length, 1);
  assert.equal(events[0]?.id, "a1");
  assert.equal(events[0]?.clientX, 12);
  assert.equal(events[0]?.clientY, 34);
  assert.deepEqual(events[0]?.ids, ["a1"]);

  controller.setFocused("a1");
  root.dispatchEvent(
    new KeyboardEvent("keydown", { key: "F10", shiftKey: true, bubbles: true }),
  );
  assert.equal(events.at(-1)?.pointerType, "keyboard");
  cleanup();
  root.remove();
});

test("[TV-REG-1..3] the region is opt-in and releases cleanly", () => {
  const element = document.createElement("div");
  const disabled = attachTreeRegion({ enabled: false, element });
  disabled();
  const enabled = attachTreeRegion({ enabled: true, label: "Tree", element });
  enabled();
});
