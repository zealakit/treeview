import { onScopeDispose, shallowRef, toValue, useId, watch } from "vue";
import type { MaybeRefOrGetter, ShallowRef } from "vue";
import { createTreeController } from "@zealakit/treeview";
import type {
  TreeController,
  TreeKey,
  TreeOptions,
  TreeStoreSync,
} from "@zealakit/treeview";

/** Every controlled field accepts a plain value, a ref or a getter. */
export type UseTreeOptions<T> = Omit<
  TreeOptions<T>,
  "items" | "expanded" | "selected" | "focused" | "checked" | "filterQuery"
> & {
  readonly items: MaybeRefOrGetter<readonly T[]>;
  readonly expanded?: MaybeRefOrGetter<readonly TreeKey[] | undefined>;
  readonly selected?: MaybeRefOrGetter<readonly TreeKey[] | undefined>;
  readonly focused?: MaybeRefOrGetter<TreeKey | null | undefined>;
  readonly checked?: MaybeRefOrGetter<readonly TreeKey[] | undefined>;
  readonly filterQuery?: MaybeRefOrGetter<string | undefined>;
};

export type TreeHandle<T> = {
  readonly controller: TreeController<T>;
  readonly treeId: string;
  /** Bumped by `controller.subscribe` so component renders stay in sync. */
  readonly version: ShallowRef<number>;
};

function readSource<T>(source: MaybeRefOrGetter<T> | undefined): T | undefined {
  return source === undefined ? undefined : toValue(source);
}

/**
 * Create the controller once, subscribe to its version and keep controlled
 * props in sync. The returned `version` ref is the adapter's render trigger.
 */
export function useTree<T>(options: UseTreeOptions<T>): TreeHandle<T> {
  const treeId = `zealakit-tree-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const {
    items: itemsSource,
    expanded: expandedSource,
    selected: selectedSource,
    focused: focusedSource,
    checked: checkedSource,
    filterQuery: filterQuerySource,
    ...rest
  } = options;

  const expanded = readSource(expandedSource);
  const selected = readSource(selectedSource);
  const focused = readSource(focusedSource);
  const checked = readSource(checkedSource);
  const filterQuery = readSource(filterQuerySource);

  const controller = createTreeController<T>({
    ...rest,
    items: toValue(itemsSource),
    ...(expanded === undefined ? {} : { expanded }),
    ...(selected === undefined ? {} : { selected }),
    ...(focused === undefined ? {} : { focused }),
    ...(checked === undefined ? {} : { checked }),
    ...(filterQuery === undefined ? {} : { filterQuery }),
  });

  const version = shallowRef(0);
  const unsubscribe = controller.subscribe(() => {
    version.value += 1;
  });

  watch(
    () => toValue(itemsSource),
    (items) => {
      controller.setItems(items);
    },
    { flush: "sync" },
  );

  watch(
    () =>
      [
        readSource(expandedSource),
        readSource(selectedSource),
        readSource(focusedSource),
        readSource(checkedSource),
        readSource(filterQuerySource),
      ] as const,
    () => {
      const nextExpanded = readSource(expandedSource);
      const nextSelected = readSource(selectedSource);
      const nextFocused = readSource(focusedSource);
      const nextChecked = readSource(checkedSource);
      const nextFilterQuery = readSource(filterQuerySource);
      const sync: TreeStoreSync = {
        ...(nextExpanded === undefined ? {} : { expanded: nextExpanded }),
        ...(nextSelected === undefined ? {} : { selected: nextSelected }),
        ...(nextFocused === undefined ? {} : { focused: nextFocused }),
        ...(nextChecked === undefined ? {} : { checked: nextChecked }),
        ...(nextFilterQuery === undefined
          ? {}
          : { filterQuery: nextFilterQuery }),
      };
      controller.sync(sync);
    },
    { flush: "post" },
  );

  onScopeDispose(() => {
    unsubscribe();
    controller.destroy();
  });

  return { controller, treeId, version };
}
