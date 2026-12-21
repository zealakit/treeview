import type { CheckStateStore } from "../check/check.js";
import { defaultTreeMessages } from "../a11y/messages.js";
import type { TreeMessages } from "../a11y/messages.js";
import type { TreeStore } from "../store/tree-store.js";
import { getPath } from "./find-path.js";
import type { TreeFlatten } from "./flatten.js";
import { attachChildren, collectSubtree, detachNodes } from "./mutate.js";
import type { AttachChildrenOptions } from "./mutate.js";
import type { TreeKey, TreeModel } from "./types.js";

export type LoadChildren<T> = (
  id: TreeKey,
  item: T,
  signal: AbortSignal,
) => Promise<readonly T[] | null | undefined>;

export type LazyLoaderOptions<T> = AttachChildrenOptions<T> & {
  readonly loadChildren: LoadChildren<T>;
  readonly check?: CheckStateStore<T> | undefined;
  readonly announce?: ((message: string) => void) | undefined;
  readonly messages?: TreeMessages | undefined;
  readonly onLoadError?: ((id: TreeKey, error: unknown) => void) | undefined;
  readonly getLabel?: ((item: T) => string) | undefined;
  readonly loadingAnnounceDelay?: number | undefined;
  readonly loadConcurrency?: number | undefined;
};

export type LazyLoader = {
  readonly expand: (id: TreeKey) => void;
  /** Load one branch and resolve when it settles (restore/reload use this). */
  readonly load: (id: TreeKey) => Promise<boolean>;
  readonly collapse: (id: TreeKey) => void;
  readonly reload: (id: TreeKey) => Promise<boolean>;
  readonly expandSiblings: (id: TreeKey) => void;
  readonly revealNode: (id: TreeKey) => Promise<boolean>;
  readonly abortFor: (ids: Iterable<TreeKey>) => void;
  readonly isPending: (id: TreeKey) => boolean;
  readonly destroy: () => void;
};

/**
 * Lazy branch loading with dedupe, abort, retry, inherited checks, a slow-load
 * announcement and bounded sibling concurrency (`TV-LAZY-1..8`, `TV-EXP-5`).
 */
export function createLazyLoader<T>(
  model: TreeModel<T>,
  flat: TreeFlatten,
  store: TreeStore<T>,
  options: LazyLoaderOptions<T>,
): LazyLoader {
  void flat;
  const messages = options.messages ?? defaultTreeMessages;
  const announce = options.announce ?? (() => undefined);
  const delay = options.loadingAnnounceDelay ?? 500;
  const maxConcurrent = Math.max(1, options.loadConcurrency ?? 4);
  const inflight = new Map<TreeKey, AbortController>();
  const slowTimers = new Map<TreeKey, ReturnType<typeof setTimeout>>();
  let destroyed = false;

  const clearSlow = (id: TreeKey): void => {
    const timer = slowTimers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    slowTimers.delete(id);
  };

  const labelOf = (id: TreeKey): string => {
    const node = model.nodes.get(id);
    if (node === undefined) return String(id);
    return options.getLabel?.(node.item) ?? String(id);
  };

  const settle = (id: TreeKey, controller: AbortController): void => {
    clearSlow(id);
    if (inflight.get(id) === controller) inflight.delete(id);
  };

  const isCurrent = (id: TreeKey, controller: AbortController): boolean => {
    const node = model.nodes.get(id);
    return (
      !destroyed &&
      inflight.get(id) === controller &&
      node !== undefined &&
      node.loadState === "loading"
    );
  };

  const loadNode = (id: TreeKey, ensureExpanded: boolean): Promise<boolean> => {
    if (destroyed) return Promise.resolve(false);
    const node = model.nodes.get(id);
    if (node === undefined) return Promise.resolve(false);
    if (node.children !== null) {
      if (ensureExpanded) store.expand(id);
      return Promise.resolve(true);
    }
    if (inflight.has(id)) {
      if (ensureExpanded) store.expand(id);
      return Promise.resolve(false);
    }
    if (ensureExpanded) store.expand(id);

    node.loadState = "loading";
    const controller = new AbortController();
    inflight.set(id, controller);
    const label = labelOf(id);
    if (delay <= 0) {
      announce(messages.loading(label));
    } else {
      slowTimers.set(
        id,
        setTimeout(() => {
          if (isCurrent(id, controller)) announce(messages.loading(label));
        }, delay),
      );
    }
    store.refresh();

    return new Promise<boolean>((resolve) => {
      let promise: Promise<readonly T[] | null | undefined>;
      try {
        promise = Promise.resolve(
          options.loadChildren(id, node.item, controller.signal),
        );
      } catch (error) {
        promise = Promise.reject(error);
      }
      promise.then(
        (children) => {
          if (!isCurrent(id, controller)) {
            resolve(false);
            return;
          }
          settle(id, controller);
          node.children = [];
          node.loadState = "loaded";
          attachChildren(model, id, children ?? [], options);
          options.check?.onChildrenLoaded(id);
          store.refresh();
          resolve(true);
        },
        (error: unknown) => {
          if (!isCurrent(id, controller)) {
            resolve(false);
            return;
          }
          settle(id, controller);
          node.loadState = "error";
          if (store.isExpanded(id)) store.collapse(id);
          else store.refresh();
          const detail = error instanceof Error ? error.message : String(error);
          announce(messages.loadError(label, detail));
          options.onLoadError?.(id, error);
          resolve(false);
        },
      );
    });
  };

  let active = 0;
  const queue: TreeKey[] = [];

  const pump = (): void => {
    while (active < maxConcurrent && queue.length > 0) {
      const next = queue.shift();
      if (next === undefined) break;
      const node = model.nodes.get(next);
      if (node === undefined || node.children !== null || inflight.has(next)) {
        continue;
      }
      active += 1;
      void loadNode(next, true).finally(() => {
        active -= 1;
        pump();
      });
    }
  };

  return {
    expand(id) {
      void loadNode(id, true);
    },
    load(id) {
      return loadNode(id, true);
    },
    collapse(id) {
      const controller = inflight.get(id);
      if (controller !== undefined) {
        controller.abort();
        inflight.delete(id);
        clearSlow(id);
        const node = model.nodes.get(id);
        if (node !== undefined && node.loadState === "loading") {
          node.loadState = "unloaded";
        }
      }
      store.collapse(id);
    },
    async reload(id) {
      if (destroyed) return false;
      const node = model.nodes.get(id);
      if (node === undefined) return false;
      const controller = inflight.get(id);
      if (controller !== undefined) {
        controller.abort();
        inflight.delete(id);
        clearSlow(id);
      }
      if (node.children !== null) {
        const descendants = collectSubtree(model, node.children);
        detachNodes(model, descendants);
      }
      node.children = null;
      node.loadState = "unloaded";
      store.refresh();
      return loadNode(id, true);
    },
    expandSiblings(id) {
      const node = model.nodes.get(id);
      if (node === undefined) return;
      const siblings =
        node.parentId === null
          ? model.roots
          : (model.nodes.get(node.parentId)?.children ?? []);
      for (const sibling of siblings) {
        const entry = model.nodes.get(sibling);
        if (entry === undefined || entry.children !== null) {
          if (entry !== undefined) store.expand(sibling);
          continue;
        }
        if (!queue.includes(sibling)) queue.push(sibling);
      }
      pump();
    },
    async revealNode(id) {
      const path = getPath(model, id);
      for (const ancestor of path) {
        if (ancestor === id) break;
        const node = model.nodes.get(ancestor);
        if (node === undefined) continue;
        if (node.children === null) {
          await loadNode(ancestor, true);
          if (destroyed) return false;
        } else {
          store.expand(ancestor);
        }
      }
      return store.getVisibleIds().includes(id);
    },
    abortFor(ids) {
      for (const id of ids) {
        const controller = inflight.get(id);
        if (controller === undefined) continue;
        controller.abort();
        inflight.delete(id);
        clearSlow(id);
        const node = model.nodes.get(id);
        if (node !== undefined && node.loadState === "loading") {
          node.loadState = "unloaded";
        }
      }
    },
    isPending(id) {
      return inflight.has(id);
    },
    destroy() {
      destroyed = true;
      for (const controller of inflight.values()) controller.abort();
      inflight.clear();
      for (const timer of slowTimers.values()) clearTimeout(timer);
      slowTimers.clear();
      queue.length = 0;
    },
  };
}
