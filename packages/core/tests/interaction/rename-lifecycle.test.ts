import assert from "node:assert/strict";
import { test } from "node:test";

import { attachRenameInput, createTreeController } from "../../dist/index.js";
import type { TreeKey } from "../../dist/index.js";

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

const mountRow = () => {
  const row = document.createElement("div");
  row.setAttribute("role", "treeitem");
  row.tabIndex = -1;
  document.body.append(row);
  return row;
};

const mountInput = (
  row: HTMLElement,
  controller: ReturnType<typeof make>,
  onFinished: () => void,
) => {
  const input = document.createElement("input");
  row.append(input);
  const cleanup = attachRenameInput(input, { controller, onFinished });
  return { input, cleanup };
};

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("[TV-REN-7] a validation failure keeps the input mounted and bound, then a valid Enter commits", async () => {
  const renames: [TreeKey, string][] = [];
  let finished = 0;
  const controller = make({
    onRename: (id: TreeKey, name: string) => {
      renames.push([id, name]);
      return true;
    },
    validateName: (name: string) =>
      name === "bad" ? "Name is not allowed" : null,
  });
  assert.equal(controller.startRename("a1"), true);
  const row = mountRow();
  const { input, cleanup } = mountInput(row, controller, () => {
    finished += 1;
  });

  input.value = "bad";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await tick();

  assert.equal(controller.getRenamingId(), "a1");
  assert.equal(controller.getRenameError(), "Name is not allowed");
  assert.equal(input.isConnected, true);
  assert.equal(document.activeElement, input);
  assert.equal(renames.length, 0);
  assert.equal(finished, 0);

  input.value = "Alpha renamed";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await tick();

  assert.deepEqual(renames, [["a1", "Alpha renamed"]]);
  assert.equal(controller.getRenamingId(), null);
  assert.equal(finished, 1);
  assert.equal(document.activeElement, row);
  cleanup();
  input.remove();
  row.remove();
});

test("[TV-REN-4] an async commit and a concurrent blur call onRename exactly once", async () => {
  let calls = 0;
  let finished = 0;
  const controller = make({
    onRename: () =>
      new Promise<boolean>((resolve) => {
        calls += 1;
        setTimeout(() => resolve(true), 10);
      }),
  });
  assert.equal(controller.startRename("a1"), true);
  const row = mountRow();
  const { input, cleanup } = mountInput(row, controller, () => {
    finished += 1;
  });

  input.value = "Alpha async";
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  input.blur();
  await new Promise((resolve) => setTimeout(resolve, 40));

  assert.equal(calls, 1);
  assert.equal(finished, 1);
  assert.equal(controller.getRenamingId(), null);
  cleanup();
  input.remove();
  row.remove();
});

test("[TV-REN-9] Escape cancels and returns focus to the owning row", async () => {
  let finished = 0;
  const controller = make({ onRename: () => true });
  assert.equal(controller.startRename("a1"), true);
  const row = mountRow();
  const { input, cleanup } = mountInput(row, controller, () => {
    finished += 1;
  });
  assert.equal(document.activeElement, input);

  document.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await tick();

  assert.equal(controller.getRenamingId(), null);
  assert.equal(finished, 1);
  assert.equal(document.activeElement, row);
  cleanup();
  input.remove();
  row.remove();
});
