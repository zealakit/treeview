import assert from "node:assert/strict";
import { test } from "node:test";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  TreeItemToggle,
  TreeItems,
} from "../dist/index.js";
import type { TreeKey, TreeRow } from "../dist/index.js";

type Item = {
  readonly id: string;
  readonly label: string;
  readonly children?: readonly Item[];
};

const ITEMS: readonly Item[] = [
  { id: "a", label: "Alpha", children: [{ id: "a1", label: "Alpha one" }] },
  { id: "b", label: "Beta" },
];

const treeProps = (items: readonly Item[]) => ({
  items,
  getId: (item: unknown) => (item as Item).id,
  getTextValue: (item: unknown) => (item as Item).label,
  getChildren: (item: unknown) => (item as Item).children ?? [],
  "aria-label": "Files",
});

const rowContent = (row: TreeRow<Item>) => [
  h(TreeItemToggle),
  h(TreeItemLabel, null, { default: () => row.item.label }),
];

test("[TV-ADP-1] asChild clones one child, merges class and keeps user-first events", async () => {
  const clicks: string[] = [];
  const Root = defineComponent({
    setup() {
      return () =>
        h(Tree, treeProps(ITEMS), {
          default: () => [
            h(TreeItems, null, {
              default: ({ row }: { row: TreeRow<unknown> }) =>
                h(
                  TreeItem,
                  { row, key: String(row.id), asChild: true },
                  {
                    default: () =>
                      h(
                        "div",
                        {
                          class: "user-row",
                          onClick: () => clicks.push("user"),
                        },
                        (row.item as Item).label,
                      ),
                  },
                ),
            }),
          ],
        });
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();

  const first = container.querySelector<HTMLElement>('[role="treeitem"]');
  assert.ok(first);
  assert.equal(first.className.includes("user-row"), true);
  assert.equal(first.getAttribute("data-slot"), "tree-item");
  first.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await nextTick();
  assert.deepEqual(clicks, ["user"]);

  wrapper.unmount();
  container.remove();
});

test("[TEST-TV-03] controlled checked and filterQuery props sync after initial mount", async () => {
  const checked = ref<readonly TreeKey[]>([]);
  const filterQuery = ref("");

  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            checkable: true,
            checked: checked.value,
            onCheckedChange: (ids: readonly TreeKey[]) => {
              checked.value = ids;
            },
            filterQuery: filterQuery.value,
            onFilterQueryChange: (q: string) => {
              filterQuery.value = q;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);

  checked.value = ["b"];
  await nextTick();
  await nextTick();
  const rows = container.querySelectorAll('[role="treeitem"]');
  assert.equal(rows[1]?.getAttribute("aria-checked"), "true");

  filterQuery.value = "Beta";
  await nextTick();
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 1);

  wrapper.unmount();
  container.remove();
});

test("[TV-CTRL-1] controlled expanded waits for the prop before expanding", async () => {
  const expanded = ref<readonly TreeKey[]>([]);
  const updates: (readonly TreeKey[])[] = [];

  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            expanded: expanded.value,
            onExpandedChange: (ids: readonly TreeKey[]) => {
              updates.push(ids);
              expanded.value = ids;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();

  const row = container.querySelector<HTMLElement>('[id$="-n-sa"]');
  assert.ok(row);
  assert.equal(row.getAttribute("aria-expanded"), "false");
  row.querySelector<HTMLElement>('[data-slot="tree-item-toggle"]')?.click();
  await nextTick();
  await nextTick();

  assert.deepEqual(
    updates.map((ids) => ids.map(String)),
    [["a"]],
  );
  assert.equal(
    container
      .querySelector<HTMLElement>('[id$="-n-sa"]')
      ?.getAttribute("aria-expanded"),
    "true",
  );
  assert.ok(container.querySelector('[id$="-n-sa1"]'));

  wrapper.unmount();
  container.remove();
});

test("[TEST-TV-03] controlled checked and filterQuery props sync after initial mount", async () => {
  const checked = ref<readonly TreeKey[]>([]);
  const filterQuery = ref("");

  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            checkable: true,
            checked: checked.value,
            onCheckedChange: (ids: readonly TreeKey[]) => {
              checked.value = ids;
            },
            filterQuery: filterQuery.value,
            onFilterQueryChange: (q: string) => {
              filterQuery.value = q;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);

  checked.value = ["b"];
  await nextTick();
  await nextTick();
  const rows = container.querySelectorAll('[role="treeitem"]');
  assert.equal(rows[1]?.getAttribute("aria-checked"), "true");

  filterQuery.value = "Beta";
  await nextTick();
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 1);

  wrapper.unmount();
  container.remove();
});

test("[TV-ADP-1] a new items ref reaches the controller", async () => {
  const items = ref<readonly Item[]>([{ id: "a", label: "Alpha" }]);

  const Root = defineComponent({
    setup() {
      return () =>
        h(Tree, treeProps(items.value), {
          default: () => [
            h(TreeItems, null, {
              default: ({ row }: { row: TreeRow<unknown> }) =>
                h(
                  TreeItem,
                  { row, key: String(row.id) },
                  { default: () => rowContent(row as TreeRow<Item>) },
                ),
            }),
          ],
        });
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();
  assert.ok(container.querySelector('[id$="-n-sa"]'));

  items.value = [{ id: "b", label: "Beta" }];
  await nextTick();
  await nextTick();
  assert.equal(container.querySelector('[id$="-n-sa"]'), null);
  assert.ok(container.querySelector('[id$="-n-sb"]'));

  wrapper.unmount();
  container.remove();
});

test("[TEST-TV-03] controlled checked and filterQuery props sync after initial mount", async () => {
  const checked = ref<readonly TreeKey[]>([]);
  const filterQuery = ref("");

  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            checkable: true,
            checked: checked.value,
            onCheckedChange: (ids: readonly TreeKey[]) => {
              checked.value = ids;
            },
            filterQuery: filterQuery.value,
            onFilterQueryChange: (q: string) => {
              filterQuery.value = q;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);

  checked.value = ["b"];
  await nextTick();
  await nextTick();
  const rows = container.querySelectorAll('[role="treeitem"]');
  assert.equal(rows[1]?.getAttribute("aria-checked"), "true");

  filterQuery.value = "Beta";
  await nextTick();
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 1);

  wrapper.unmount();
  container.remove();
});

test("[TV-ANIM-1] collapsing group keeps children mounted while closing", async () => {
  const captured: { current: { collapse(id: string): void } | null } = {
    current: null,
  };
  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            defaultExpanded: ["a"],
            animate: true,
            onController: (ctrl: { collapse(id: string): void }) => {
              captured.current = ctrl;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();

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

  captured.current?.collapse("a");
  await nextTick();
  await nextTick();
  assert.equal(group.isConnected, true);
  assert.equal(group.getAttribute("data-state"), "closing");
  assert.ok(group.querySelector('[role="treeitem"]'));

  finish?.();
  await new Promise((resolve) => setTimeout(resolve, 10));
  await nextTick();
  assert.equal(container.querySelector('[role="group"]'), null);

  wrapper.unmount();
  container.remove();
});

test("[TEST-TV-03] controlled checked and filterQuery props sync after initial mount", async () => {
  const checked = ref<readonly TreeKey[]>([]);
  const filterQuery = ref("");

  const Root = defineComponent({
    setup() {
      return () =>
        h(
          Tree,
          {
            ...treeProps(ITEMS),
            checkable: true,
            checked: checked.value,
            onCheckedChange: (ids: readonly TreeKey[]) => {
              checked.value = ids;
            },
            filterQuery: filterQuery.value,
            onFilterQueryChange: (q: string) => {
              filterQuery.value = q;
            },
          },
          {
            default: () => [
              h(TreeItems, null, {
                default: ({ row }: { row: TreeRow<unknown> }) =>
                  h(
                    TreeItem,
                    { row, key: String(row.id) },
                    { default: () => rowContent(row as TreeRow<Item>) },
                  ),
              }),
            ],
          },
        );
    },
  });

  const container = document.createElement("div");
  document.body.append(container);
  const wrapper = mount(Root, { attachTo: container });
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 2);

  checked.value = ["b"];
  await nextTick();
  await nextTick();
  const rows = container.querySelectorAll('[role="treeitem"]');
  assert.equal(rows[1]?.getAttribute("aria-checked"), "true");

  filterQuery.value = "Beta";
  await nextTick();
  await nextTick();
  assert.equal(container.querySelectorAll('[role="treeitem"]').length, 1);

  wrapper.unmount();
  container.remove();
});
