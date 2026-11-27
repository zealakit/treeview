import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createTreeController } from "@zealakit/treeview-core";
import type {
  TreeController,
  TreeOptions,
  TreeStoreSync,
} from "@zealakit/treeview-core";

export type TreeHandle<T> = {
  readonly controller: TreeController<T>;
  readonly treeId: string;
};

/** Create the controller once, subscribe to its version and sync controlled props. */
export function useTree<T>(options: TreeOptions<T>): TreeHandle<T> {
  const reactId = useId();
  const treeId = `zealakit-tree-${reactId.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const ref = useRef<TreeController<T> | null>(null);
  if (ref.current === null) {
    ref.current = createTreeController(options);
  }
  const controller = ref.current;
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
    };
    controller.sync(sync);
  }, [controller, options.expanded, options.selected, options.focused]);

  useEffect(() => {
    controller.setItems(options.items);
  }, [controller, options.items]);

  useEffect(() => () => controller.destroy(), [controller]);

  return { controller, treeId };
}
