/** Resolve `"auto"` against the mounted element's computed direction. */
export function resolveDir(
  element: HTMLElement | null,
  dir: "ltr" | "rtl" | "auto",
): "ltr" | "rtl" {
  if (dir === "ltr" || dir === "rtl") return dir;
  if (element === null) return "ltr";
  const declared = element.closest("[dir]")?.getAttribute("dir");
  if (declared === "rtl" || declared === "ltr") return declared;
  if (typeof getComputedStyle !== "function") return "ltr";
  return getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}
