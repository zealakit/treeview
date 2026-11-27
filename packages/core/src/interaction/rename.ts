import { createLayer } from "@zealakit/ui-engine";
import { createCompositionGuard } from "@zealakit/ui-engine/keyboard";
import type { TreeController } from "../create-tree-controller.js";
import type { TreeKey } from "../model/types.js";

export type RenameBindingOptions<T> = {
  readonly controller: TreeController<T>;
  readonly onFinished?: ((id: TreeKey) => void) | undefined;
};

/**
 * Bind one rename `<input>` to the controller: escape is owned by an engine
 * layer (so an outer Dialog stays open), Enter ignores IME composition, and a
 * blur only commits when focus moved inside the page (`TV-REN-1..10`).
 */
export function attachRenameInput<T>(
  input: HTMLInputElement,
  options: RenameBindingOptions<T>,
): () => void {
  const { controller } = options;
  const id = controller.getRenamingId();
  if (id === null) return () => undefined;

  input.value = controller.getText(id);
  input.setAttribute("data-slot", "tree-item-rename-input");
  const guard = createCompositionGuard(input);
  const layer = createLayer({
    element: input,
    modal: false,
    dismiss: { escapeKey: true, outsidePress: false },
    onDismiss: () => {
      controller.cancelRename();
    },
  });

  const finish = async (): Promise<void> => {
    await controller.commitRename(input.value);
    options.onFinished?.(id);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Enter") return;
    if (guard.composing || guard.justEnded(event)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    void finish();
  };

  const onBlur = (): void => {
    if (!document.hasFocus()) {
      controller.cancelRename();
      options.onFinished?.(id);
      return;
    }
    if (controller.getRenamingId() === id) void finish();
  };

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
