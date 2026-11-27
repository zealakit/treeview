import { createTypeahead } from "@zealakit/ui-engine/keyboard";
import type { TypeaheadHandle } from "@zealakit/ui-engine/keyboard";
import type { TreeKey } from "../model/types.js";

export type TreeTypeaheadOptions = {
  readonly getRowCount: () => number;
  readonly getRowAt: (index: number) => { readonly id: TreeKey } | null;
  readonly getTextAt: (index: number) => string;
  readonly getFocusedIndex: () => number;
  readonly isRenaming: () => boolean;
  readonly onMatch: (index: number) => void;
};

/**
 * Engine typeahead in index mode (`TV-TYPE-1..4`). Vietnamese folding lives in
 * the engine; TreeView only supplies text and a match callback.
 */
export function createTreeTypeahead(options: TreeTypeaheadOptions): {
  handleKeyDown: (event: KeyboardEvent) => boolean;
  reset: () => void;
  destroy: () => void;
} {
  const handle: TypeaheadHandle = createTypeahead({
    count: options.getRowCount,
    getTextAt: options.getTextAt,
    getActiveIndex: options.getFocusedIndex,
    onMatch: (_item, index) => options.onMatch(index),
  });
  return {
    handleKeyDown: (event) => {
      if (options.isRenaming()) return false;
      return handle.handleKeyDown(event);
    },
    reset: () => handle.reset(),
    destroy: () => handle.destroy(),
  };
}
