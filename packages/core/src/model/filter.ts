import type { TreeKey, TreeModel } from "./types.js";

export type FilterMode = "hide" | "highlight";

export type TreeFilterFn<T> = (item: T, query: string) => boolean;

export type TreeFilterResult = {
  readonly query: string;
  readonly active: boolean;
  readonly matchedIds: ReadonlySet<TreeKey>;
  readonly ancestorIds: ReadonlySet<TreeKey>;
  readonly visibleIds: ReadonlySet<TreeKey> | null;
};

/** Walk the parent chain and collect every ancestor id. */
function ancestorsOf<T>(
  model: TreeModel<T>,
  ids: Iterable<TreeKey>,
): Set<TreeKey> {
  const ancestors = new Set<TreeKey>();
  for (const id of ids) {
    let parent = model.nodes.get(id)?.parentId ?? null;
    const seen = new Set<TreeKey>();
    while (parent !== null && !seen.has(parent)) {
      seen.add(parent);
      ancestors.add(parent);
      parent = model.nodes.get(parent)?.parentId ?? null;
    }
  }
  return ancestors;
}

/** Pure filter evaluation used by the controller and tests. */
export function evaluateTreeFilter<T>(
  model: TreeModel<T>,
  query: string,
  match: TreeFilterFn<T>,
  mode: FilterMode,
): TreeFilterResult {
  const trimmed = query.trim();
  if (trimmed.length === 0) {
    return {
      query,
      active: false,
      matchedIds: new Set(),
      ancestorIds: new Set(),
      visibleIds: null,
    };
  }
  const matched = new Set<TreeKey>();
  for (const node of model.nodes.values()) {
    if (match(node.item, trimmed)) matched.add(node.id);
  }
  const ancestors = ancestorsOf(model, matched);
  if (mode === "highlight") {
    return {
      query,
      active: true,
      matchedIds: matched,
      ancestorIds: ancestors,
      visibleIds: null,
    };
  }
  const visible = new Set<TreeKey>([...matched, ...ancestors]);
  return {
    query,
    active: true,
    matchedIds: matched,
    ancestorIds: ancestors,
    visibleIds: visible,
  };
}
