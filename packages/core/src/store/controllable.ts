/**
 * One field of `TreeController` state. A field is either controlled (the prop is
 * present, the store only requests changes through `onChange`) or uncontrolled
 * (the store owns the value). The mode is fixed at creation (`TV-CTRL-1/2`).
 */
export type ControllableOptions<T> = {
  readonly controlled: boolean;
  readonly defaultValue: T;
  readonly onChange?: ((value: T) => void) | undefined;
  readonly equals?: ((a: T, b: T) => boolean) | undefined;
  readonly warn?: ((message: string) => void) | undefined;
  readonly name?: string | undefined;
};

export type Controllable<T> = {
  readonly controlled: boolean;
  readonly get: () => T;
  readonly set: (value: T) => void;
  /** Apply a controlled prop; `undefined` means the parent dropped the prop. */
  readonly sync: (value: T | undefined) => void;
};

export function createControllable<T>(
  options: ControllableOptions<T>,
): Controllable<T> {
  const equals = options.equals ?? Object.is;
  let value = options.defaultValue;
  let modeWarned = false;

  return {
    controlled: options.controlled,
    get: () => value,
    set(next) {
      if (equals(value, next)) return;
      if (options.controlled) {
        options.onChange?.(next);
        return;
      }
      value = next;
      options.onChange?.(next);
    },
    sync(next) {
      if (next === undefined) {
        if (options.controlled && !modeWarned) {
          modeWarned = true;
          (options.warn ?? console.warn)(
            `TreeView: ${options.name ?? "a state field"} switched from controlled to uncontrolled; the initial mode is kept (TV-CTRL-2).`,
          );
        }
        return;
      }
      value = next;
    },
  };
}

export function sameIdList(
  a: readonly (string | number)[],
  b: readonly (string | number)[],
): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return false;
  }
  return true;
}

export function sameIdSet(
  a: ReadonlySet<string | number>,
  b: ReadonlySet<string | number>,
): boolean {
  if (a.size !== b.size) return false;
  for (const id of a) {
    if (!b.has(id)) return false;
  }
  return true;
}
