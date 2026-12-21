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
  readonly setCheckedIds: (ids: readonly TreeKey[]) => boolean;
  readonly replaceState: (
    nextOwn: ReadonlyMap<TreeKey, boolean>,
    nextPending: ReadonlySet<TreeKey>,
  ) => void;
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
    const seen = new Set<TreeKey>();
    const stack: { readonly id: TreeKey; readonly visited: boolean }[] = [
      { id, visited: false },
    ];
    while (stack.length > 0) {
      const frame = stack.pop();
      if (frame === undefined) continue;
      const node = model.nodes.get(frame.id);
      if (node === undefined || node.children === null) continue;
      if (frame.visited) {
        if (!isLeafLike(node)) recomputeAgg(frame.id);
        continue;
      }
      if (seen.has(frame.id)) continue;
      seen.add(frame.id);
      stack.push({ id: frame.id, visited: true });
      for (let i = node.children.length - 1; i >= 0; i -= 1) {
        const childId = node.children[i];
        if (childId === undefined) continue;
        const child = model.nodes.get(childId);
        if (child !== undefined && !isLeafLike(child)) {
          stack.push({ id: childId, visited: false });
        }
      }
    }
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
      if (!checked) pendingChecked.delete(id);
      setOwn(id, checked);
      if (cascade) recomputeAncestors(id);
      return;
    }
    const seen = new Set<TreeKey>();
    const stack: TreeKey[] = [id];
    while (stack.length > 0) {
      const current = stack.pop();
      if (current === undefined || seen.has(current)) continue;
      seen.add(current);
      const entry = model.nodes.get(current);
      if (entry === undefined || isDisabled(current)) continue;
      if (isLeafLike(entry)) {
        setOwn(current, checked);
        continue;
      }
      for (const child of entry.children ?? []) stack.push(child);
    }
    recomputeSubtree(id);
    recomputeAncestors(id);
  };

  const toggleCheck = (id: TreeKey): void => {
    if (isDisabled(id)) return;
    setChecked(id, derive(id) !== "checked");
  };

  const applyInitialChecked = (
    ids: readonly TreeKey[],
    skipRecompute = false,
  ): void => {
    const seen = new Set<TreeKey>();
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
      if (isDisabled(id)) continue;
      if (!cascade || isLeafLike(node)) {
        setOwn(id, true);
        continue;
      }
      const stack: TreeKey[] = [id];
      while (stack.length > 0) {
        const current = stack.pop();
        if (current === undefined || seen.has(current)) continue;
        seen.add(current);
        const entry = model.nodes.get(current);
        if (entry === undefined || isDisabled(current)) continue;
        if (isLeafLike(entry)) {
          setOwn(current, true);
          continue;
        }
        for (const child of entry.children ?? []) stack.push(child);
      }
    }
    if (!skipRecompute) {
      // eslint-disable-next-line no-use-before-define -- recomputeAll is initialized below in the same closure
      recomputeAll();
    }
  };

  const onChildrenLoaded = (parentId: TreeKey): void => {
    const parent = model.nodes.get(parentId);
    if (parent === undefined || isLeafLike(parent)) return;
    if (!cascade) {
      for (const childId of parent.children ?? []) {
        if (isDisabled(childId) || !pendingChecked.has(childId)) continue;
        pendingChecked.delete(childId);
        setOwn(childId, true);
      }
      pendingChecked.delete(parentId);
      return;
    }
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
    const seen = new Set<TreeKey>();
    const stack: TreeKey[] = [];
    for (let i = model.roots.length - 1; i >= 0; i -= 1) {
      const root = model.roots[i];
      if (root !== undefined) stack.push(root);
    }
    while (stack.length > 0) {
      const id = stack.pop();
      if (id === undefined || seen.has(id)) continue;
      seen.add(id);
      const node = model.nodes.get(id);
      if (node === undefined) continue;
      const state = derive(id);
      const leafLike = node.children === null || node.children.length === 0;
      if (state === "checked") {
        if (which === "all") result.push(id);
        else if (which === "leaves" && leafLike) result.push(id);
        else if (which === "parents" && !leafLike) result.push(id);
      }
      if (node.children === null) continue;
      for (let i = node.children.length - 1; i >= 0; i -= 1) {
        const child = node.children[i];
        if (child !== undefined) stack.push(child);
      }
    }
    return result;
  };

  const recomputeAll = (): void => {
    const seenIds = new Set<TreeKey>();
    const stack: { readonly id: TreeKey; readonly visited: boolean }[] = [];
    for (let i = model.roots.length - 1; i >= 0; i -= 1) {
      const root = model.roots[i];
      if (root !== undefined) stack.push({ id: root, visited: false });
    }
    while (stack.length > 0) {
      const frame = stack.pop();
      if (frame === undefined) continue;
      const node = model.nodes.get(frame.id);
      if (node === undefined || node.children === null) continue;
      if (frame.visited) {
        if (!isLeafLike(node)) recomputeAgg(frame.id);
        continue;
      }
      if (seenIds.has(frame.id)) continue;
      seenIds.add(frame.id);
      stack.push({ id: frame.id, visited: true });
      for (let i = node.children.length - 1; i >= 0; i -= 1) {
        const child = node.children[i];
        if (child !== undefined) stack.push({ id: child, visited: false });
      }
    }
  };

  // Initial aggregate for every loaded parent (bottom-up).
  recomputeAll();

  const replaceState = (
    nextOwn: ReadonlyMap<TreeKey, boolean>,
    nextPending: ReadonlySet<TreeKey>,
  ): void => {
    ownChecked.clear();
    for (const [k, v] of nextOwn) ownChecked.set(k, v);
    pendingChecked.clear();
    for (const k of nextPending) pendingChecked.add(k);
    agg.clear();
    recomputeAll();
  };

  const setCheckedIds = (ids: readonly TreeKey[]): boolean => {
    const prevOwn = new Map(ownChecked);
    const prevPending = new Set(pendingChecked);
    ownChecked.clear();
    pendingChecked.clear();
    agg.clear();
    applyInitialChecked(ids, true);
    recomputeAll();
    if (ownChecked.size !== prevOwn.size) return true;
    if (pendingChecked.size !== prevPending.size) return true;
    for (const [k, v] of ownChecked) {
      if (prevOwn.get(k) !== v) return true;
    }
    for (const k of pendingChecked) {
      if (!prevPending.has(k)) return true;
    }
    return false;
  };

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
    setCheckedIds,
    replaceState,
    onChildrenLoaded,
    recomputeAll,
    forget(ids) {
      for (const id of ids) {
        ownChecked.delete(id);
        agg.delete(id);
        pendingChecked.delete(id);
      }
    },
  };
}
