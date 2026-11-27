import { createTree } from "../dist/index.js";
import { runTreeContractSuite } from "../../../tests/contract/tree-contract.ts";
import type {
  ContractItem,
  MountedTree,
} from "../../../tests/contract/tree-contract.ts";

runTreeContractSuite("vanilla", {
  async mount(options): Promise<MountedTree> {
    const container = document.createElement("div");
    container.setAttribute("aria-label", "Contract tree");
    document.body.append(container);
    const handle = createTree<ContractItem>(container, {
      items: options.items,
      getId: (item) => item.id,
      getTextValue: (item) => item.label,
      getChildren: (item) =>
        item.lazy === true ? null : (item.children ?? []),
      isDisabled: (item) => item.disabled === true,
      draggable: options.draggable,
      filterQuery: options.filterQuery,

      checkable: options.checkable === true ? true : undefined,
      selectionMode: options.selectionMode,
      defaultExpanded: options.defaultExpanded,
      onRename:
        options.onRename === undefined
          ? undefined
          : (id, name) => options.onRename?.(String(id), name) ?? false,
      validateName: options.validateName,
      loadChildren:
        options.loadChildren === undefined
          ? undefined
          : async (id) => options.loadChildren?.(String(id)) ?? [],
      onContextMenu:
        options.onContextMenu === undefined
          ? undefined
          : (event) =>
              options.onContextMenu?.({
                id: String(event.id),
                ids: event.ids.map(String),
              }),
      renderRow: (row, element, ctx) => {
        const toggle = document.createElement("span");
        toggle.textContent = row.hasChildren ? (row.expanded ? "▾" : "▸") : "";
        element.append(toggle);
        ctx.part("toggle", toggle);
        if (options.checkable === true) {
          const checkbox = document.createElement("span");
          checkbox.textContent =
            row.checked === "checked"
              ? "☑"
              : row.checked === "indeterminate"
                ? "◪"
                : "☐";
          element.append(checkbox);
          ctx.part("checkbox", checkbox);
        }
        const label = document.createElement("span");
        label.textContent = row.item.label;
        element.append(label);
        ctx.part("label", label);
      },
    });
    return {
      container,
      controller: handle.controller,
      getRow: (id) => container.querySelector<HTMLElement>(`[id$="-n-s${id}"]`),
      rerender: async () => {
        handle.refresh();
      },
      cleanup: async () => {
        handle.destroy();
        container.remove();
      },
    };
  },
});
