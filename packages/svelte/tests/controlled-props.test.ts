import assert from "node:assert/strict";
import { test } from "node:test";
import { flushSync, mount, tick, unmount } from "svelte";
import ContractTree from "./fixtures/contract-tree.svelte";
import type { TreeController } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

test("[TEST-TV-03] svelte: controlled checked and filterQuery props sync after mount", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const captured: { current: TreeController<Item> | null } = {
    current: null,
  };
  let checkedState: readonly (string | number)[] = [];

  const props = {
    items: ITEMS,
    checkable: true,
    checked: [] as readonly string[],
    filterQuery: "",
    onCheckedChange: (ids: readonly (string | number)[]) => {
      checkedState = ids;
    },
    onController: (ctrl: TreeController<Item>) => {
      captured.current = ctrl;
    },
  };

  const app = mount(ContractTree, { target: container, props });
  flushSync();
  await tick();
  flushSync();

  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);
  const controller = captured.current;
  assert.ok(controller);

  // Simulate parent updating controlled `checked` and `filterQuery` via controller.sync
  controller.sync({ checked: ["b"], filterQuery: "Beta" });
  flushSync();
  await tick();
  flushSync();

  const items = container.querySelectorAll('[role="treeitem"]');
  assert.equal(items.length, 1);
  assert.equal(items[0]?.getAttribute("aria-checked"), "true");
  void checkedState;

  unmount(app);
  container.remove();
});
