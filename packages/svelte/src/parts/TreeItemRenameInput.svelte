<script lang="ts">
  import { attachRenameInput, getRowDomId } from "@zealakit/treeview-core";
  import { getRowContext, getTreeContext } from "../tree-context.js";

  const tree = getTreeContext<unknown>();
  const context = getRowContext<unknown>();

  const initialText = tree.tree.controller.getText(context.row.id);
  const renameError = $derived(tree.tree.renameError);
  const errorId = $derived(
    `${getRowDomId(tree.treeId, context.row.id)}-error`,
  );

  let element = $state<HTMLInputElement | null>(null);
  $effect(() => {
    const input = element;
    if (input === null) return;
    return attachRenameInput(input, { controller: tree.tree.controller });
  });
</script>

<input
  bind:this={element}
  type="text"
  value={initialText}
  data-slot="tree-item-rename-input"
  aria-invalid={renameError === null ? undefined : "true"}
  aria-describedby={renameError === null ? undefined : errorId}
/>
