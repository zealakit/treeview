import type {
  CheckState,
  CheckStrategy,
  NodeRecord,
  TreeKey,
  TreeModel,
} from "../model/types.js";

export type AggCounts = {
  total: number;
  checked: number;
  mixed: number;
};

export type CheckOptions<T> = {
  readonly cascade?: boolean | undefined;
  readonly strategy?: CheckStrategy | undefined;
  readonly isDisabled?: ((item: T) => boolean) | undefined;
  readonly warn?: ((message: string) => void) | undefined;
};

export type CheckStateStore<T> = {
  readonly model: TreeModel<T>;
  readonly cascade: boolean;
  readonly strategy: CheckStrategy;
  readonly ownChecked: ReadonlyMap<TreeKey, boolean>;
  readonly agg: ReadonlyMap<TreeKey, AggCounts>;
  readonly pendingChecked: ReadonlySet<TreeKey>;
  readonly getCheckState: (id: TreeKey) => CheckState;
  readonly getCheckedIds: (strategy?: CheckStrategy) => readonly TreeKey[];
  readonly setChecked: (id: TreeKey, checked: boolean) => void;
  readonly toggleCheck: (id: TreeKey) => void;
  readonly applyInitialChecked: (ids: readonly TreeKey[]) => void;
  /** Called after lazy children are attached, before their aggregate is rebuilt. */
  readonly onChildrenLoaded: (parentId: TreeKey) => void;
  readonly forget: (ids: Iterable<TreeKey>) => void;
  readonly recomputeAll: () => void;
};

/**
 * Tri-state model (`TV-CHK-1..11`). Leaf-like nodes own a boolean; loaded parents
 * derive their state from per-child counters, so a toggle costs O(depth).
 */
export function createCheckState<T>(
  model: TreeModel<T>,
  options: CheckOptions<T> = {},
): CheckStateStore<T> {
  const cascade = options.cascade ?? true;
  const strategy = options.strategy ?? "all";
  const isDisabled = (id: TreeKey): boolean => {
    const node = model.nodes.get(id);
    return node === undefined
      ? true
      : (options.isDisabled?.(node.item) ?? false);
  };
  const ownChecked = new Map<TreeKey, boolean>();
  const agg = new Map<TreeKey, AggCounts>();
  const pendingChecked = new Set<TreeKey>();

  const isLeafLike = (node: NodeRecord<T>): boolean =>
    node.children === null || node.children.length === 0;

  const derive = (id: TreeKey): CheckState => {
    const node = model.nodes.get(id);
    if (node === undefined) return "unchecked";
    if (!cascade) {
      return ownChecked.get(id) === true ? "checked" : "unchecked";
    }
    if (isLeafLike(node)) {
      return ownChecked.get(id) === true ? "checked" : "unchecked";
    }
    const counts = agg.get(id);
    if (counts === undefined || counts.total === 0) {
      return ownChecked.get(id) === true ? "checked" : "unchecked";
    }
    if (counts.checked === counts.total) return "checked";
    if (counts.checked === 0 && counts.mixed === 0) return "unchecked";
    return "indeterminate";
  };

  const recomputeAgg = (id: TreeKey): void => {
    const node = model.nodes.get(id);
    if (node === undefined || isLeafLike(node) || node.children === null) {
      agg.delete(id);
      return;
    }
    let total = 0;
    let checked = 0;
    let mixed = 0;
    for (const childId of node.children) {
      if (isDisabled(childId)) continue;
      total += 1;
      const state = derive(childId);
      if (state === "checked") checked += 1;
      else if (state === "indeterminate") mixed += 1;
    }
    agg.set(id, { total, checked, mixed });
  };

  const recomputeSubtree = (id: TreeKey): void => {
    const node = model.nodes.get(id);
    if (node === undefined || node.children === null) return;
    for (const childId of node.children) {
      const child = model.nodes.get(childId);
      if (child !== undefined && !isLeafLike(child)) recomputeSubtree(childId);
    }
    recomputeAgg(id);
  };

  const recomputeAncestors = (id: TreeKey): void => {
    let current = model.nodes.get(id)?.parentId ?? null;
    while (current !== null) {
      recomputeAgg(current);
      current = model.nodes.get(current)?.parentId ?? null;
    }
  };

  const setOwn = (id: TreeKey, checked: boolean): void => {
    ownChecked.set(id, checked);
  };

  const setChecked = (id: TreeKey, checked: boolean): void => {
    const node = model.nodes.get(id);
    if (node === undefined || isDisabled(id)) return;
    if (!cascade || isLeafLike(node)) {
      setOwn(id, checked);
      if (cascade) recomputeAncestors(id);
      return;
    }
    const apply = (current: TreeKey, seen: Set<TreeKey>): void => {
      if (seen.has(current)) return;
      seen.add(current);
      const entry = model.nodes.get(current);
      if (entry === undefined || isDisabled(current)) return;
      if (isLeafLike(entry)) {
        setOwn(current, checked);
        return;
      }
      for (const child of entry.children ?? []) apply(child, seen);
    };
    apply(id, new Set());
    recomputeSubtree(id);
    recomputeAncestors(id);
  };

  const toggleCheck = (id: TreeKey): void => {
    if (isDisabled(id)) return;
    setChecked(id, derive(id) !== "checked");
  };

  const applyInitialChecked = (ids: readonly TreeKey[]): void => {
    for (const id of ids) {
      const node = model.nodes.get(id);
      if (
        node === undefined ||
        (node.children === null && node.loadState !== "loaded")
      ) {
        pendingChecked.add(id);
        if (node !== undefined) setOwn(id, true);
        continue;
      }
      setChecked(id, true);
    }
  };

  const onChildrenLoaded = (parentId: TreeKey): void => {
    const parent = model.nodes.get(parentId);
    if (parent === undefined || isLeafLike(parent)) return;
    // The parent may still carry its pre-load boolean (ownChecked) as intent.
    const inherit = derive(parentId) === "checked";
    for (const childId of parent.children ?? []) {
      if (isDisabled(childId)) continue;
      const child = model.nodes.get(childId);
      if (child === undefined) continue;
      if (pendingChecked.has(childId)) {
        pendingChecked.delete(childId);
        setOwn(childId, true);
        continue;
      }
      if (inherit && isLeafLike(child)) setOwn(childId, true);
    }
    pendingChecked.delete(parentId);
    ownChecked.delete(parentId);
    recomputeSubtree(parentId);
    recomputeAncestors(parentId);
  };

  const getCheckedIds = (
    which: CheckStrategy = strategy,
  ): readonly TreeKey[] => {
    const result: TreeKey[] = [];
    const walk = (id: TreeKey, seen: Set<TreeKey>): void => {
      if (seen.has(id)) return;
      seen.add(id);
      const node = model.nodes.get(id);
      if (node === undefined) return;
      const state = derive(id);
      const leafLike = node.children === null || node.children.length === 0;
      if (state === "checked") {
        if (which === "all") result.push(id);
        else if (which === "leaves" && leafLike) result.push(id);
        else if (which === "parents" && !leafLike) result.push(id);
      }
      if (node.children === null) return;
      for (const child of node.children) walk(child, seen);
    };
    const seen = new Set<TreeKey>();
    for (const root of model.roots) walk(root, seen);
    return result;
  };

  // Initial aggregate for every loaded parent (bottom-up).
  const initialise = (id: TreeKey, seen: Set<TreeKey>): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const node = model.nodes.get(id);
    if (node === undefined || node.children === null) return;
    for (const child of node.children) initialise(child, seen);
    if (!isLeafLike(node)) recomputeAgg(id);
  };
  const seen = new Set<TreeKey>();
  for (const root of model.roots) initialise(root, seen);

  return {
    model,
    cascade,
    strategy,
    ownChecked,
    agg,
    pendingChecked,
    getCheckState: derive,
    getCheckedIds,
    setChecked,
    toggleCheck,
    applyInitialChecked,
    onChildrenLoaded,
    recomputeAll() {
      const walk = (id: TreeKey, seen: Set<TreeKey>): void => {
        if (seen.has(id)) return;
        seen.add(id);
        const node = model.nodes.get(id);
        if (node === undefined || node.children === null) return;
        for (const child of node.children) walk(child, seen);
        if (!isLeafLike(node)) recomputeAgg(id);
      };
      const seenIds = new Set<TreeKey>();
      for (const root of model.roots) walk(root, seenIds);
    },
    forget(ids) {
      for (const id of ids) {
        ownChecked.delete(id);
        agg.delete(id);
        pendingChecked.delete(id);
      }
    },
  };
}
