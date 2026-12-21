import { createLayer } from "@zealakit/ui-engine";
import { createCompositionGuard } from "@zealakit/ui-engine/keyboard";
import type { TreeController } from "../create-tree-controller.js";
import type { TreeKey } from "../model/types.js";

export type RenameBindingOptions<T> = {
  readonly controller: TreeController<T>;
  readonly onFinished?: ((id: TreeKey) => void) | undefined;
  /** Resolve the owning row at finish time when the input itself is detached. */
  readonly getRowElement?: (() => HTMLElement | null) | undefined;
};

/**
 * Bind one rename `<input>` to the controller: escape is owned by an engine
 * layer (so an outer Dialog stays open), Enter ignores IME composition, and a
 * blur only commits when focus moved inside the page (`TV-REN-1..10`).
 *
 * A commit can be asynchronous. `committing` makes the Enter-triggered commit
 * and a concurrent blur share one call; a failed validation keeps the input
 * mounted and bound so the user can correct it.
 */
export function attachRenameInput<T>(
  input: HTMLInputElement,
  options: RenameBindingOptions<T>,
): () => void {
  const { controller } = options;
  const id = controller.getRenamingId();
  if (id === null) return () => undefined;

  const rowElement = input.closest<HTMLElement>('[role="treeitem"]');
  let committing = false;
  let finished = false;

  const focusOwningRow = (): void => {
    const target =
      options.getRowElement?.() ??
      (rowElement !== null && rowElement.isConnected ? rowElement : null);
    if (target === null) return;
    // Adapters update the DOM when the rename state changes; focus after that.
    queueMicrotask(() => {
      if (target.isConnected) target.focus();
    });
  };

  const finish = (): void => {
    if (finished) return;
    finished = true;
    options.onFinished?.(id);
    focusOwningRow();
  };

  const guard = createCompositionGuard(input);

  const layer = createLayer({
    element: input,
    modal: false,
    dismiss: { escapeKey: true, outsidePress: false },
    onDismiss: () => {
      if (finished) return;
      controller.cancelRename();
      finish();
    },
  });

  const commit = async (): Promise<void> => {
    if (committing || finished) return;
    committing = true;
    try {
      await controller.commitRename(input.value);
      // A validation failure keeps the same rename active: stay mounted/bound.
      if (controller.getRenamingId() === id) return;
      finish();
    } finally {
      committing = false;
    }
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Enter") return;
    if (guard.composing || guard.justEnded(event)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    void commit();
  };

  const onBlur = (): void => {
    if (committing || finished) return;
    if (!input.ownerDocument.hasFocus()) {
      controller.cancelRename();
      finish();
      return;
    }
    if (controller.getRenamingId() === id) void commit();
  };

  input.value = controller.getText(id);
  input.setAttribute("data-slot", "tree-item-rename-input");

  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("blur", onBlur);
  input.focus();
  input.setSelectionRange(0, input.value.length);

  return () => {
    input.removeEventListener("keydown", onKeyDown);
    input.removeEventListener("blur", onBlur);
    guard.destroy();
    layer.release();
  };
}
