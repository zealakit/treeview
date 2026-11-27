import { flushSync, mount, tick, unmount } from "svelte";
import ContractTree from "./fixtures/contract-tree.svelte";
import { runTreeContractSuite } from "../../../tests/contract/tree-contract.ts";
import type {
  ContractItem,
  MountedTree,
} from "../../../tests/contract/tree-contract.ts";
import type { TreeController } from "../dist/index.js";

runTreeContractSuite("svelte", {
  async mount(options): Promise<MountedTree> {
    const container = document.createElement("div");
    document.body.append(container);
    const captured: { current: TreeController<ContractItem> | null } = {
      current: null,
    };

    const app = mount(ContractTree, {
      target: container,
      props: {
        items: options.items,
        ...(options.defaultExpanded === undefined
          ? {}
          : { defaultExpanded: options.defaultExpanded }),
        ...(options.selectionMode === undefined
          ? {}
          : { selectionMode: options.selectionMode }),
        ...(options.checkable === undefined
          ? {}
          : { checkable: options.checkable }),
        validateName: options.validateName,
        draggable: options.draggable,
        filterQuery: options.filterQuery,
        ...(options.onRename === undefined
          ? {}
          : { onRename: options.onRename }),
        ...(options.loadChildren === undefined
          ? {}
          : { loadChildren: options.loadChildren }),
        ...(options.onContextMenu === undefined
          ? {}
          : { onContextMenu: options.onContextMenu }),
        onController: (controller: TreeController<ContractItem>) => {
          captured.current = controller;
        },
      },
    });

    flushSync();
    await tick();
    flushSync();

    const controller = captured.current;
    if (controller === null) throw new Error("controller was not created");

    return {
      container,
      controller,
      getRow: (id) => container.querySelector<HTMLElement>(`[id$="-n-s${id}"]`),
      rerender: async () => {
        flushSync();
        await tick();
        flushSync();
      },
      cleanup: async () => {
        unmount(app);
        flushSync();
        container.remove();
      },
    };
  },
});
