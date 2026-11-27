import { createRegion } from "@zealakit/ui-engine/internal";
import type { Cleanup } from "@zealakit/ui-engine";

export type TreeRegionOptions = {
  readonly enabled: boolean;
  readonly label?: string | undefined;
  readonly element: HTMLElement;
};

/**
 * Opt-in F6 region (`TV-REG-1..3`, `Q-SPEC-2`). The engine `/internal` handle is
 * never exposed: the public surface only accepts `region?: boolean | { label? }`.
 */
export function attachTreeRegion(options: TreeRegionOptions): Cleanup {
  if (!options.enabled) return () => undefined;
  const handle = createRegion({
    element: options.element,
    label: options.label ?? null,
  });
  return () => handle.release();
}
