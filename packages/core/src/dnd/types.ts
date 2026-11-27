import type { DropPosition, TreeKey } from "../model/types.js";

export type DropTarget = {
  readonly parentId: TreeKey | null;
  readonly index: number;
};

export type DropIndicator = {
  readonly targetId: TreeKey;
  readonly position: DropPosition;
  readonly level: number;
};

export type MoveRejection =
  | "empty"
  | "not-found"
  | "not-draggable"
  | "into-self"
  | "into-descendant"
  | "target-not-container"
  | "target-not-loaded"
  | "max-depth"
  | "pending"
  | "no-change"
  | "app-rejected";

export type MoveEvent = {
  readonly ids: readonly TreeKey[];
  readonly target: DropTarget;
  readonly moves: readonly {
    readonly id: TreeKey;
    readonly from: DropTarget;
    readonly to: DropTarget;
  }[];
  readonly source: "pointer" | "keyboard";
};

export type MoveResult =
  | { readonly ok: true; readonly event: MoveEvent }
  | { readonly ok: false; readonly reason: MoveRejection };

export type CanDrop = (event: MoveEvent) => boolean | Promise<boolean>;
export type OnMove = (
  event: MoveEvent,
) => boolean | void | Promise<boolean | void>;
