export const CONTRACT_VERSION = "1.0.0" as const;

export const REACT_PROP_NAMES = Object.freeze({
  tabindex: "tabIndex",
  readonly: "readOnly",
  class: "className",
  for: "htmlFor",
  autofocus: "autoFocus",
  autocomplete: "autoComplete",
  contenteditable: "contentEditable",
} as const);

export type ReactPropAliasMap = typeof REACT_PROP_NAMES;

type ReactPropKey<K extends string> = K extends keyof ReactPropAliasMap
  ? ReactPropAliasMap[K]
  : K;

export type ReactProps<T extends Record<string, unknown>> = {
  [K in keyof T as K extends string ? ReactPropKey<K> : K]: T[K];
};

export function toReactProps<T extends Record<string, unknown>>(
  props: T,
): ReactProps<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const mapped = Object.hasOwn(REACT_PROP_NAMES, key)
      ? REACT_PROP_NAMES[key as keyof ReactPropAliasMap]
      : undefined;
    if (mapped !== undefined && Object.hasOwn(props, mapped)) {
      continue;
    }
    const targetKey = mapped ?? key;
    if (targetKey === "__proto__") {
      continue;
    }
    Object.defineProperty(out, targetKey, {
      value,
      enumerable: true,
      configurable: true,
      writable: true,
    });
  }
  return out as ReactProps<T>;
}

export const PRIMITIVE_CONTRACT = Object.freeze({
  version: CONTRACT_VERSION,
  reactPropNames: REACT_PROP_NAMES,
  toReactProps,
});
