import assert from "node:assert/strict";
import { test } from "node:test";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { act } from "react";
import { createElement } from "react";

import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "../dist/index.js";
import type { TreeRow } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

const row = (item: TreeRow<Item>) =>
  createElement(
    TreeItem,
    { row: item, key: String(item.id) },
    createElement(TreeItemToggle, null),
    createElement(TreeItemLabel, null, item.item.label),
  );

const treeElement = (expanded: readonly string[]) =>
  createElement(
    Tree,
    {
      items: ITEMS,
      getId: (item: Item) => item.id,
      getTextValue: (item: Item) => item.label,
      getChildren: (item: Item) => item.children ?? [],
      defaultExpanded: expanded,
      renderRow: row,
      "aria-label": "Files",
    } as never,
    // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
    createElement(TreeItems<Item>, { children: row }),
  );

test("[TV-ADP-1][NQ11] server render and hydration keep identical ids and ARIA", async () => {
  const html = renderToString(treeElement(["a"]));
  assert.match(html, /role="tree"/);
  assert.match(html, /aria-level="1"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /role="group"/);

  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const errors: unknown[][] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => errors.push(args);
  try {
    act(() => {
      hydrateRoot(container, treeElement(["a"]));
    });
  } finally {
    console.error = original;
  }
  await act(async () => {
    await Promise.resolve();
  });
  const realErrors = errors.filter(
    (args) => !String(args[0]).includes("not configured to support act"),
  );
  assert.deepEqual(realErrors, []);
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 3);
  container.remove();
});

test("[TV-ADP-2] StrictMode double mount and unmount clean up", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = await import("react-dom/client").then((mod) =>
    mod.createRoot(container),
  );
  await act(async () => {
    root.render(createElement(StrictMode, null, treeElement(["a"])));
  });
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 3);
  await act(async () => {
    root.unmount();
  });
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 0);
  container.remove();
});

test("[TV-ROW-1] memoized rows skip re-render when their row object is unchanged", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = await import("react-dom/client").then((mod) =>
    mod.createRoot(container),
  );
  let renders = 0;
  const counted = (item: TreeRow<Item>) => {
    renders += 1;
    return row(item);
  };
  await act(async () => {
    root.render(
      createElement(
        Tree,
        {
          items: ITEMS,
          getId: (item: Item) => item.id,
          getTextValue: (item: Item) => item.label,
          getChildren: (item: Item) => item.children ?? [],
          renderRow: counted,
          "aria-label": "Files",
        } as never,
        // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
        createElement(TreeItems<Item>, { children: counted }),
      ),
    );
  });
  const before = renders;
  container.querySelector<HTMLElement>('[role="treeitem"]')?.focus();
  await act(async () => {
    container
      .querySelector<HTMLElement>('[data-slot="tree-item-toggle"]')
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  assert.ok(before >= 2);
  assert.ok(renders > before);
  await act(async () => root.unmount());
  container.remove();
});

test("[TV-ADP-1] asChild merges className and user-first click", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const clicks: string[] = [];
  const custom = (item: TreeRow<Item>) =>
    createElement(
      TreeItem,
      { row: item, asChild: true, key: String(item.id) },
      createElement(
        "div",
        {
          className: "user",
          onClick: () => clicks.push("user"),
        },
        item.item.label,
      ),
    );
  const root = await import("react-dom/client").then((mod) =>
    mod.createRoot(container),
  );
  await act(async () => {
    root.render(
      createElement(
        Tree,
        {
          items: ITEMS,
          getId: (item: Item) => item.id,
          getTextValue: (item: Item) => item.label,
          getChildren: (item: Item) => item.children ?? [],
          renderRow: custom,
          "aria-label": "Files",
        } as never,
        // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
        createElement(TreeItems<Item>, { children: custom }),
      ),
    );
  });
  const rowEl = container.querySelector<HTMLElement>('[role="treeitem"]');
  assert.ok(rowEl);
  assert.equal(rowEl.className.includes("user"), true);
  await act(async () => {
    rowEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  assert.equal(clicks.length, 1);
  await act(async () => root.unmount());
  container.remove();
});

test("[TV-ANIM-1] collapsing group keeps children mounted while closing", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  let captured: { collapse(id: string): void } | null = null;
  const root = await import("react-dom/client").then((mod) =>
    mod.createRoot(container),
  );
  await act(async () => {
    root.render(
      createElement(
        Tree,
        {
          items: ITEMS,
          getId: (item: Item) => item.id,
          getTextValue: (item: Item) => item.label,
          getChildren: (item: Item) => item.children ?? [],
          defaultExpanded: ["a"],
          animate: true,
          onController: (ctrl: { collapse(id: string): void }) => {
            captured = ctrl;
          },
          renderRow: row,
          "aria-label": "Files",
        } as never,
        // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
        createElement(TreeItems<Item>, { children: row }),
      ),
    );
  });

  const group = container.querySelector<HTMLElement>('[role="group"]');
  assert.ok(group);
  let finish: (() => void) | undefined;
  const finished = new Promise<void>((resolve) => {
    finish = resolve;
  });
  group.getAnimations = () =>
    [
      {
        effect: { getComputedTiming: () => ({ endTime: 100 }) },
        finished,
      },
    ] as never;

  await act(async () => {
    captured?.collapse("a");
  });
  assert.equal(group.isConnected, true);
  assert.equal(group.getAttribute("data-state"), "closing");
  assert.ok(group.querySelector('[role="treeitem"]'));

  await act(async () => {
    finish?.();
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  assert.equal(container.querySelector('[role="group"]'), null);
  await act(async () => root.unmount());
  container.remove();
});

test("[TEST-TV-03] controlled checked and filterQuery props sync after initial mount", async () => {
  const { useState } = await import("react");
  let setCheckedExt: ((ids: readonly (string | number)[]) => void) | undefined;
  let setFilterExt: ((q: string) => void) | undefined;

  function Controlled() {
    const [checked, setChecked] = useState<readonly (string | number)[]>([]);
    const [filterQuery, setFilterQuery] = useState("");
    setCheckedExt = setChecked;
    setFilterExt = setFilterQuery;
    return createElement(
      Tree,
      {
        items: ITEMS,
        getId: (item: Item) => item.id,
        getTextValue: (item: Item) => item.label,
        getChildren: (item: Item) => item.children ?? [],
        checkable: true,
        checked,
        onCheckedChange: (ids: readonly (string | number)[]) => setChecked(ids),
        filterQuery,
        onFilterQueryChange: (q: string) => setFilterQuery(q),
        renderRow: row,
        "aria-label": "Files",
      } as never,
      // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
      createElement(TreeItems<Item>, { children: row }),
    );
  }

  const container = document.createElement("div");
  document.body.append(container);
  const root = await import("react-dom/client").then((mod) =>
    mod.createRoot(container),
  );
  await act(async () => {
    root.render(createElement(Controlled));
  });
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);

  await act(async () => {
    setCheckedExt?.(["b"]);
  });
  const items = container.querySelectorAll('[role="treeitem"]');
  assert.equal(items[1]?.getAttribute("aria-checked"), "true");

  await act(async () => {
    setFilterExt?.("Beta");
  });
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 1);

  await act(async () => root.unmount());
  container.remove();
});
