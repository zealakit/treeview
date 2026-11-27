import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick } from "vue";
import {
  Tree,
  TreeEmpty,
  TreeItem,
  TreeItemCheckbox,
  TreeItemLabel,
  TreeItemRenameInput,
  TreeItemToggle,
  TreeItems,
} from "../dist/index.js";
import { runTreeContractSuite } from "../../../tests/contract/tree-contract.ts";
import type {
  ContractItem,
  MountedTree,
} from "../../../tests/contract/tree-contract.ts";
import type {
  TreeContextMenuEvent,
  TreeController,
  TreeKey,
  TreeRow,
} from "../dist/index.js";

runTreeContractSuite("vue", {
  async mount(options): Promise<MountedTree> {
    const container = document.createElement("div");
    document.body.append(container);
    let controller: TreeController<ContractItem> | null = null;

    const renderRow = (row: TreeRow<ContractItem>) =>
      h(
        TreeItem,
        { row, key: String(row.id) },
        {
          default: () => [
            h(TreeItemToggle),
            options.checkable === true ? h(TreeItemCheckbox) : null,
            h(TreeItemLabel, null, { default: () => row.item.label }),
            row.renaming ? h(TreeItemRenameInput) : null,
          ],
        },
      );

    const Root = defineComponent({
      setup() {
        return () =>
          h(
            Tree,
            {
              items: options.items,
              getId: (item: unknown) => (item as ContractItem).id,
              getTextValue: (item: unknown) => (item as ContractItem).label,
              getChildren: (item: unknown) => {
                const value = item as ContractItem;
                return value.lazy === true ? null : (value.children ?? []);
              },
              isDisabled: (item: unknown) =>
                (item as ContractItem).disabled === true,
              ...(options.checkable === true ? { checkable: true } : {}),
              ...(options.selectionMode === undefined
                ? {}
                : { selectionMode: options.selectionMode }),
              ...(options.defaultExpanded === undefined
                ? {}
                : { defaultExpanded: options.defaultExpanded }),
              ...(options.draggable === undefined
                ? {}
                : { draggable: options.draggable }),
              ...(options.filterQuery === undefined
                ? {}
                : { filterQuery: options.filterQuery }),

              ...(options.validateName === undefined
                ? {}
                : { validateName: options.validateName }),
              ...(options.onRename === undefined
                ? {}
                : {
                    onRename: (id: TreeKey, name: string) =>
                      options.onRename?.(String(id), name) ?? false,
                  }),
              ...(options.loadChildren === undefined
                ? {}
                : {
                    loadChildren: (id: TreeKey) =>
                      options.loadChildren?.(String(id)) ?? Promise.resolve([]),
                  }),
              ...(options.onContextMenu === undefined
                ? {}
                : {
                    onContextMenu: (event: TreeContextMenuEvent) =>
                      options.onContextMenu?.({
                        id: String(event.id),
                        ids: event.ids.map(String),
                      }),
                  }),
              onController: (value: TreeController<unknown>) => {
                controller = value as TreeController<ContractItem>;
              },
              "aria-label": "Contract tree",
            },
            {
              default: () => [
                h(TreeItems, null, {
                  default: ({ row }: { row: TreeRow<unknown> }) =>
                    renderRow(row as TreeRow<ContractItem>),
                }),
                h(TreeEmpty, null, { default: () => "Nothing here" }),
              ],
            },
          );
      },
    });

    const wrapper = mount(Root, { attachTo: container });
    await nextTick();

    const treeController = controller;
    if (treeController === null) throw new Error("controller was not created");

    return {
      container,
      controller: treeController,
      getRow: (id) => container.querySelector<HTMLElement>(`[id$="-n-s${id}"]`),
      rerender: async () => {
        await nextTick();
        await Promise.resolve();
        await nextTick();
      },
      cleanup: async () => {
        wrapper.unmount();
        container.remove();
      },
    };
  },
});
