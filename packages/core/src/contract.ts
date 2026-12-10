export const CONTRACT_VERSION = "1.0.0" as const;

export type ReactPropAliasMap = Readonly<Record<string, string>>;

export const REACT_PROP_NAMES: ReactPropAliasMap = Object.freeze({
  tabindex: "tabIndex",
  readonly: "readOnly",
  "aria-activedescendant": "aria-activedescendant",
});

export function toReactProps<T extends Record<string, unknown>>(
  props: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const mapped = REACT_PROP_NAMES[key] ?? key;
    out[mapped] = value;
  }
  return out;
}

export const PRIMITIVE_CONTRACT = Object.freeze({
  version: CONTRACT_VERSION,
  reactPropNames: REACT_PROP_NAMES,
  toReactProps,
});
