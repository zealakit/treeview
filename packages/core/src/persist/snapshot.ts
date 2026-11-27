import type { TreeKey } from "../model/types.js";

export type TreeSnapshot = {
  readonly v: 1;
  readonly expanded: TreeKey[];
  readonly selected: TreeKey[];
  readonly checked: TreeKey[];
  readonly focused: TreeKey | null;
  readonly cut: TreeKey[];
};

export type SnapshotSource = {
  readonly expanded: Iterable<TreeKey>;
  readonly selected: Iterable<TreeKey>;
  readonly checked: Iterable<TreeKey>;
  readonly focused: TreeKey | null;
  readonly cut?: Iterable<TreeKey> | undefined;
};

export type SnapshotLimits = {
  readonly maxIds?: number;
  readonly maxIdLength?: number;
};

export type RestorePlan = {
  readonly ok: boolean;
  readonly snapshot: TreeSnapshot | null;
  readonly errors: string[];
  readonly pendingExpanded: TreeKey[];
  readonly pendingChecked: TreeKey[];
};

export type ParseSnapshotOptions = SnapshotLimits & {
  readonly isKnown?: (id: TreeKey) => boolean;
};

const DEFAULT_MAX_IDS = 10_000;
const DEFAULT_MAX_ID_LENGTH = 256;
const DANGEROUS = new Set(["__proto__", "constructor", "prototype"]);
const LISTS = ["expanded", "selected", "checked", "cut"] as const;

export function createSnapshot(source: SnapshotSource): TreeSnapshot {
  return {
    v: 1,
    expanded: [...new Set(source.expanded)],
    selected: [...new Set(source.selected)],
    checked: [...new Set(source.checked)],
    focused: source.focused,
    cut: [...new Set(source.cut ?? [])],
  };
}

/**
 * Validate an untrusted snapshot without ever writing through a prototype key
 * (`NS10`, `TV-PERSIST-1..5`). Unknown ids are reported as pending so a lazy
 * branch can be restored later.
 */
export function parseSnapshot(
  input: unknown,
  options: ParseSnapshotOptions = {},
): RestorePlan {
  const maxIds = options.maxIds ?? DEFAULT_MAX_IDS;
  const maxIdLength = options.maxIdLength ?? DEFAULT_MAX_ID_LENGTH;
  const errors: string[] = [];
  const empty: RestorePlan = {
    ok: false,
    snapshot: null,
    errors,
    pendingExpanded: [],
    pendingChecked: [],
  };

  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    errors.push("snapshot must be a plain object");
    return empty;
  }
  const record = input as Record<string, unknown>;
  const version = Object.getOwnPropertyDescriptor(record, "v")?.value;
  if (version !== 1) {
    errors.push("snapshot version must be 1");
    return empty;
  }

  const readList = (name: (typeof LISTS)[number]): TreeKey[] => {
    const descriptor = Object.getOwnPropertyDescriptor(record, name);
    if (descriptor === undefined) return [];
    if (!Array.isArray(descriptor.value)) {
      errors.push(`${name} must be an array`);
      return [];
    }
    let entries = descriptor.value as unknown[];
    if (entries.length > maxIds) {
      errors.push(`${name} is capped at ${maxIds} ids`);
      entries = entries.slice(0, maxIds);
    }
    const result: TreeKey[] = [];
    const seen = new Set<TreeKey>();
    for (const entry of entries) {
      if (typeof entry === "number") {
        if (!Number.isFinite(entry)) {
          errors.push(`${name} contains a non-finite number`);
          continue;
        }
      } else if (typeof entry === "string") {
        if (entry.length > maxIdLength) {
          errors.push(`${name} contains an id longer than ${maxIdLength}`);
          continue;
        }
        if (DANGEROUS.has(entry)) {
          errors.push(`${name} ignores the dangerous key ${entry}`);
          continue;
        }
      } else {
        errors.push(`${name} contains a non-string/non-number id`);
        continue;
      }
      if (seen.has(entry)) continue;
      seen.add(entry);
      result.push(entry);
    }
    return result;
  };

  const expanded = readList("expanded");
  const selected = readList("selected");
  const checked = readList("checked");
  const cut = readList("cut");

  let focused: TreeKey | null = null;
  const focusedDescriptor = Object.getOwnPropertyDescriptor(record, "focused");
  if (focusedDescriptor !== undefined) {
    const value = focusedDescriptor.value;
    if (value === null || value === undefined) {
      focused = null;
    } else if (typeof value === "string") {
      if (value.length > maxIdLength) {
        errors.push("focused id is too long");
      } else if (DANGEROUS.has(value)) {
        errors.push(`focused ignores the dangerous key ${value}`);
      } else {
        focused = value;
      }
    } else if (typeof value === "number" && Number.isFinite(value)) {
      focused = value;
    } else {
      errors.push("focused must be a string, a finite number or null");
    }
  }

  const isKnown = options.isKnown;
  const pending = (ids: readonly TreeKey[]): TreeKey[] =>
    isKnown === undefined ? [] : ids.filter((id) => !isKnown(id));

  return {
    ok: true,
    snapshot: { v: 1, expanded, selected, checked, focused, cut },
    errors,
    pendingExpanded: pending(expanded),
    pendingChecked: pending(checked),
  };
}
