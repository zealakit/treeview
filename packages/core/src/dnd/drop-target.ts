/**
 * Pure depth projection for a pointer drop (`TV-DND-10/11`, Spec §13.3).
 *
 * `dx` is the horizontal distance from the row's indent origin; one indent step
 * changes the target depth by one. RTL inverts the sign.
 */
export type DepthProjectionInput = {
  readonly baseDepth: number;
  readonly dx: number;
  readonly indentWidth?: number | undefined;
  readonly maxDepth?: number | undefined;
  readonly dir?: "ltr" | "rtl" | undefined;
};

export type DepthProjection = {
  readonly depth: number;
  readonly valid: boolean;
};

export function projectDepthDrop(input: DepthProjectionInput): DepthProjection {
  const indent = input.indentWidth ?? 16;
  const direction = input.dir === "rtl" ? -1 : 1;
  const steps = Math.round(input.dx / indent) * direction;
  const unclamped = input.baseDepth + steps;
  if (unclamped < 0) return { depth: 0, valid: false };
  if (input.maxDepth !== undefined && unclamped > input.maxDepth) {
    return { depth: input.maxDepth, valid: false };
  }
  return { depth: unclamped, valid: true };
}
