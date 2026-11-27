import type { TreeKey } from "../model/types.js";

/**
 * Deterministic DOM id fragment for a tree key (`TV-ARIA-8`). `1` becomes `n1`
 * and `"1"` becomes `s1`; anything outside `[A-Za-z0-9-]` is hex-escaped, so the
 * id is stable on the server and the client.
 */
export function escapeTreeKey(key: TreeKey): string {
  const prefix = typeof key === "number" ? "n" : "s";
  const raw = String(key);
  let escaped = "";
  for (let index = 0; index < raw.length; index += 1) {
    const character = raw[index];
    if (character !== undefined && /[A-Za-z0-9-]/.test(character)) {
      escaped += character;
    } else {
      escaped += `_${raw.charCodeAt(index).toString(16)}_`;
    }
  }
  return `${prefix}${escaped}`;
}

export function getRowDomId(treeId: string, key: TreeKey): string {
  return `${treeId}-n-${escapeTreeKey(key)}`;
}
