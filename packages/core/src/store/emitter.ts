/** Minimal synchronous observable used by the store and the controller. */
export type Emitter = {
  readonly subscribe: (listener: () => void) => () => void;
  readonly notify: () => void;
  readonly getVersion: () => number;
  readonly clear: () => void;
};

export function createEmitter(): Emitter {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notify() {
      version += 1;
      // Snapshot: a listener may unsubscribe itself while we notify.
      // oxlint-disable-next-line unicorn/no-useless-spread -- detach iteration from mutation
      for (const listener of [...listeners]) listener();
    },
    getVersion() {
      return version;
    },
    clear() {
      listeners.clear();
    },
  };
}
