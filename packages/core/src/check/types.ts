import type { CheckStrategy, SelectionMode, TreeKey } from "../model/types.js";

export type CheckableOptions = {
  /** `true` cascades to loaded descendants; `false` keeps nodes independent. */
  readonly cascade?: boolean;
  /** Which ids `checked` / `onCheckedChange` expose. Default `"all"`. */
  readonly strategy?: CheckStrategy;
};

/**
 * Checkable trees cannot also be single/multiple-selection trees (`TV-CHK-11`,
 * `Q-TV-1`); the union makes the illegal combination a type error.
 */
export type TreeSelectionOrCheckOptions =
  | {
      readonly checkable?: false;
      readonly selectionMode?: SelectionMode;
      readonly selectionFollowsFocus?: boolean;
      readonly selected?: readonly TreeKey[];
      readonly defaultSelected?: readonly TreeKey[];
      readonly onSelectedChange?: (ids: readonly TreeKey[]) => void;
      readonly checked?: never;
      readonly defaultChecked?: never;
      readonly onCheckedChange?: never;
    }
  | {
      readonly checkable: true | CheckableOptions;
      readonly selectionMode?: "none";
      readonly selectionFollowsFocus?: never;
      readonly checked?: readonly TreeKey[];
      readonly defaultChecked?: readonly TreeKey[];
      readonly onCheckedChange?: (
        ids: readonly TreeKey[],
        meta: { readonly strategy: CheckStrategy },
      ) => void;
      readonly selected?: never;
      readonly defaultSelected?: never;
      readonly onSelectedChange?: never;
    };
