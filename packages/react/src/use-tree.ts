"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createTreeController } from "@zealakit/treeview";
import type {
  TreeController,
  TreeOptions,
  TreeStoreSync,
} from "@zealakit/treeview";

export type TreeHandle<T> = {
  readonly controller: TreeController<T>;
  readonly treeId: string;
};

/** Create the controller once, subscribe to its version and sync controlled props. */
export function useTree<T>(options: TreeOptions<T>): TreeHandle<T> {
  const reactId = useId();
  const treeId = `zealakit-tree-${reactId.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [controller] = useState(() => createTreeController(options));
  useSyncExternalStore(
    controller.subscribe,
    controller.getVersion,
    controller.getVersion,
  );

  useEffect(() => {
    const sync: TreeStoreSync = {
      ...(options.expanded === undefined ? {} : { expanded: options.expanded }),
      ...(options.selected === undefined ? {} : { selected: options.selected }),
      ...(options.focused === undefined ? {} : { focused: options.focused }),
      ...(options.checked === undefined ? {} : { checked: options.checked }),
      ...(options.filterQuery === undefined
        ? {}
        : { filterQuery: options.filterQuery }),
    };
    controller.sync(sync);
  }, [
    controller,
    options.expanded,
    options.selected,
    options.focused,
    options.checked,
    options.filterQuery,
  ]);

  const mountedItemsRef = useRef(options.items);
  useEffect(() => {
    if (mountedItemsRef.current === options.items) {
      return;
    }
    mountedItemsRef.current = options.items;
    controller.setItems(options.items);
  }, [controller, options.items]);

  const pendingDestroyRef = useRef<{ cancelled: boolean } | null>(null);
  useEffect(() => {
    if (pendingDestroyRef.current !== null) {
      pendingDestroyRef.current.cancelled = true;
      pendingDestroyRef.current = null;
    }
    return () => {
      const token = { cancelled: false };
      pendingDestroyRef.current = token;
      queueMicrotask(() => {
        if (!token.cancelled) {
          controller.destroy();
        }
      });
    };
  }, [controller]);

  return { controller, treeId };
}
