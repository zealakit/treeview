import type { SelectionMode, TreeRow } from "../model/types.js";
import { getRowDomId } from "./ids.js";

export type TreeAriaInput = {
  readonly treeId: string;
  readonly labelId?: string | undefined;
  readonly selectionMode: SelectionMode;
  readonly checkable: boolean;
};

export type TreeAriaProps = {
  readonly role: "tree";
  readonly id: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-multiselectable"?: "true";
};

/** `role="tree"` and its container-level ARIA (`TV-ARIA-1..2`). */
export function getTreeAriaProps(input: TreeAriaInput): TreeAriaProps {
  return {
    role: "tree",
    id: input.treeId,
    ...(input.labelId === undefined
      ? {}
      : { "aria-labelledby": input.labelId }),
    ...(input.selectionMode === "multiple"
      ? { "aria-multiselectable": "true" as const }
      : {}),
  };
}

export type RowAriaOptions = {
  readonly selectionMode: SelectionMode;
  readonly checkable: boolean;
};

export type RowAriaProps = {
  readonly role: "treeitem";
  readonly id: string;
  readonly "aria-level": string;
  readonly "aria-posinset": string;
  readonly "aria-setsize": string;
  readonly "aria-expanded"?: "true" | "false";
  readonly "aria-selected"?: "true" | "false";
  readonly "aria-checked"?: "true" | "false" | "mixed";
  readonly "aria-disabled"?: "true";
  readonly "aria-busy"?: "true";
  readonly "aria-labelledby"?: string;
};

/**
 * Row ARIA (`TV-ARIA-3..7`): leaves never get `aria-expanded`; `aria-selected`
 * is absent under `selectionMode: "none"` and whenever checkboxes are shown.
 */
export function getRowAriaProps(
  row: TreeRow<unknown>,
  options: RowAriaOptions,
  treeId: string,
  labelId?: string | undefined,
): RowAriaProps {
  return {
    role: "treeitem",
    id: getRowDomId(treeId, row.id),
    "aria-level": String(row.level),
    "aria-posinset": String(row.posinset),
    "aria-setsize": String(row.setsize),
    ...(row.hasChildren
      ? {
          "aria-expanded": row.expanded
            ? ("true" as const)
            : ("false" as const),
        }
      : {}),
    ...(options.selectionMode !== "none" && !options.checkable
      ? {
          "aria-selected": row.selected
            ? ("true" as const)
            : ("false" as const),
        }
      : {}),
    ...(options.checkable
      ? {
          "aria-checked":
            row.checked === "checked"
              ? ("true" as const)
              : row.checked === "indeterminate"
                ? ("mixed" as const)
                : ("false" as const),
        }
      : {}),
    ...(row.disabled ? { "aria-disabled": "true" as const } : {}),
    ...(row.loadState === "loading" ? { "aria-busy": "true" as const } : {}),
    ...(labelId === undefined ? {} : { "aria-labelledby": labelId }),
  };
}
