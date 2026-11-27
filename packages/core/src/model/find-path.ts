import type { TreeKey, TreeModel } from "./types.js";

/**
 * Walk `parentId` up to the root, guarded against a corrupt/cyclic chain.
 * Returns `[root, ..., id]`, or `[id]` when the chain is broken.
 */
export function getPath<T>(
  model: TreeModel<T>,
  id: TreeKey,
): readonly TreeKey[] {
  const path: TreeKey[] = [];
  const seen = new Set<TreeKey>();
  let current: TreeKey | null = id;
  while (current !== null) {
    if (seen.has(current)) {
      const at = path.indexOf(current);
      if (at !== -1) path.length = at + 1;
      break;
    }
    seen.add(current);
    const node = model.nodes.get(current);
    if (node === undefined) break;
    path.push(current);
    current = node.parentId;
  }
  return path.reverse();
}

/** True when `candidateId` sits below `ancestorId` (never true for itself). */
export function isDescendant<T>(
  model: TreeModel<T>,
  candidateId: TreeKey,
  ancestorId: TreeKey,
): boolean {
  const seen = new Set<TreeKey>();
  let current = model.nodes.get(candidateId)?.parentId ?? null;
  while (current !== null) {
    if (current === ancestorId) return true;
    if (seen.has(current)) return false;
    seen.add(current);
    current = model.nodes.get(current)?.parentId ?? null;
  }
  return false;
}
