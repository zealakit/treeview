/** English defaults for every announcement (`NS4`, Spec §11). */
export type TreeMessages = {
  readonly loading: (label: string) => string;
  readonly loadError: (label: string, error: string) => string;
  readonly moveDone: (
    label: string,
    parent: string,
    level: number,
    pos: number,
    size: number,
  ) => string;
  readonly moveRejected: (label: string, reason: string) => string;
  readonly dragCancelled: () => string;
  readonly cut: (count: number) => string;
  readonly renameRejected: (reason: string) => string;
};

export const defaultTreeMessages: TreeMessages = {
  loading: (label) => `Loading ${label}`,
  loadError: (label, error) => `Could not load ${label}. ${error}`,
  moveDone: (label, parent, level, pos, size) =>
    `Moved ${label} into ${parent}, level ${level}, ${pos} of ${size}`,
  moveRejected: (label, reason) => `Cannot move ${label} here. ${reason}`,
  dragCancelled: () => "Move cancelled",
  cut: (count) => `${count} items ready to move`,
  renameRejected: (reason) => reason,
};
