import assert from "node:assert/strict";
import { test } from "node:test";

import { createTree } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "A", children: [{ id: "a1", label: "A1" }] },
  { id: "b", label: "B" },
];

const make = () => {
  const root = document.createElement("div");
  root.setAttribute("aria-label", "Animated");
  document.body.append(root);
  const handle = createTree(root, {
    items: ITEMS,
    getId: (item) => item.id,
    getTextValue: (item) => item.label,
    getChildren: (item) => item.children ?? [],
    defaultExpanded: ["a"],
    animate: true,
    renderRow: (row, element) => {
      element.textContent = row.item.label;
    },
  });
  return { root, handle };
};

const fakeAnimation = () => {
  let finish: (() => void) | undefined;
  const finished = new Promise<void>((resolve) => {
    finish = resolve;
  });
  return {
    finish: () => finish?.(),
    animation: {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished,
    },
  };
};

const tick = () => new Promise((resolve) => setTimeout(resolve, 10));

test("[TV-ANIM-1] a collapsing group stays mounted as closing until the exit settles", async () => {
  const { root, handle } = make();
  try {
    const group = root.querySelector<HTMLElement>('[role="group"]');
    assert.ok(group);
    const fake = fakeAnimation();
    group.getAnimations = () => [fake.animation] as never;

    handle.controller.collapse("a");
    handle.refresh();
    assert.equal(group.isConnected, true);
    assert.equal(group.getAttribute("data-state"), "closing");

    fake.finish();
    await tick();
    assert.equal(group.isConnected, false);
  } finally {
    handle.destroy();
    root.remove();
  }
});

test("[TV-ANIM-2] re-expanding mid-collapse cancels the removal", async () => {
  const { root, handle } = make();
  try {
    const group = root.querySelector<HTMLElement>('[role="group"]');
    assert.ok(group);
    const fake = fakeAnimation();
    group.getAnimations = () => [fake.animation] as never;

    handle.controller.collapse("a");
    handle.refresh();
    assert.equal(group.getAttribute("data-state"), "closing");
    handle.controller.expand("a");
    handle.refresh();
    assert.equal(group.getAttribute("data-state"), "open");

    fake.finish();
    await tick();
    assert.equal(group.isConnected, true);
    assert.equal(group.getAttribute("data-state"), "open");
  } finally {
    handle.destroy();
    root.remove();
  }
});
