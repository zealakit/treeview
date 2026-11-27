/**
 * Shared accent-insensitive normalization for Vietnamese filtering. The engine
 * owns typeahead folding; this helper keeps the filter's matching rules explicit.
 */
const COMBINING = /\p{Diacritic}/gu;

export function normalizeFilterText(value: string): string {
  return value
    .normalize("NFD")
    .replace(COMBINING, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .trim();
}
