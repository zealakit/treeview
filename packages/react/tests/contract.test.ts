import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import {
  Tree,
  TreeItem,
  TreeItemCheckbox,
  TreeItemLabel,
  TreeEmpty,
  TreeItemRenameInput,
  TreeItemToggle,
  TreeItems,
} from "../dist/index.js";
import { runTreeContractSuite } from "../../../tests/contract/tree-contract.ts";
import type {
  ContractItem,
  MountedTree,
} from "../../../tests/contract/tree-contract.ts";
import type { TreeController, TreeRow } from "../dist/index.js";

runTreeContractSuite("react", {
  async mount(options): Promise<MountedTree> {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    let controller: TreeController<ContractItem> | null = null;

    const renderRow = (row: TreeRow<ContractItem>) =>
      createElement(
        TreeItem,
        { row, key: String(row.id) },
        createElement(TreeItemToggle, null),
        options.checkable === true
          ? createElement(TreeItemCheckbox, null)
          : null,
        createElement(TreeItemLabel, null, row.item.label),
        row.renaming ? createElement(TreeItemRenameInput, null) : null,
      );

    await act(async () => {
      root.render(
        createElement(
          Tree,
          {
            items: options.items,
            getId: (item: ContractItem) => item.id,
            getTextValue: (item: ContractItem) => item.label,
            getChildren: (item: ContractItem) =>
              item.lazy === true ? null : (item.children ?? []),
            isDisabled: (item: ContractItem) => item.disabled === true,
            draggable: options.draggable,
            filterQuery: options.filterQuery,

            checkable: options.checkable === true ? true : undefined,
            selectionMode: options.selectionMode,
            defaultExpanded: options.defaultExpanded,
            onRename: options.onRename,
            validateName: options.validateName,
            loadChildren:
              options.loadChildren === undefined
                ? undefined
                : async (id: string) => options.loadChildren?.(id) ?? [],
            onContextMenu: options.onContextMenu,
            renderRow,
            onController: (value: TreeController<ContractItem>) => {
              controller = value;
            },
            "aria-label": "Contract tree",
          } as never,
          // oxlint-disable-next-line react/no-children-prop -- render-prop children cannot be positional in createElement
          createElement(TreeItems<ContractItem>, { children: renderRow }),
          createElement(TreeEmpty, null, "Nothing here"),
        ),
      );
    });

    const treeController = controller;
    if (treeController === null) throw new Error("controller was not created");
    return {
      container,
      controller: treeController,
      getRow: (id) => container.querySelector<HTMLElement>(`[id$="-n-s${id}"]`),
      rerender: async () => {
        await act(async () => {
          await Promise.resolve();
        });
      },
      cleanup: async () => {
        await act(async () => {
          root.unmount();
        });
        container.remove();
      },
    };
  },
});
