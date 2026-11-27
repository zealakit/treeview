/** Variable-height row index backed by a Fenwick (binary indexed) tree. */
export type SizeIndex = {
  readonly count: number;
  readonly resize: (newCount: number) => void;
  readonly getSize: (index: number) => number;
  readonly setSize: (index: number, size: number) => boolean;
  readonly getOffset: (index: number) => number;
  readonly getTotalSize: () => number;
  readonly findIndexAtOffset: (offset: number) => number;
  readonly getVisibleRange: (
    scrollTop: number,
    viewportHeight: number,
    overscan?: number,
  ) => {
    readonly start: number;
    readonly end: number;
    readonly offsetTop: number;
  };
};

export function createSizeIndex(count: number, defaultSize: number): SizeIndex {
  const size = Math.max(1, defaultSize);
  let length = Math.max(0, count);
  let sizes = Array.from({ length: length }, () => size);
  let tree = Array.from({ length: length + 1 }, () => 0);

  function add(index: number, delta: number): void {
    for (let node = index + 1; node <= length; node += node & -node) {
      tree[node] = (tree[node] ?? 0) + delta;
    }
  }

  function prefix(end: number): number {
    let total = 0;
    for (let node = Math.min(end, length); node > 0; node -= node & -node) {
      total += tree[node] ?? 0;
    }
    return total;
  }

  function rebuild(): void {
    tree = Array.from({ length: length + 1 }, () => 0);
    for (let at = 0; at < length; at += 1) add(at, sizes[at] ?? size);
  }
  rebuild();

  const index: SizeIndex = {
    get count() {
      return length;
    },
    resize(newCount) {
      const next = Math.max(0, newCount);
      if (next === length) return;
      if (next < length) {
        sizes = sizes.slice(0, next);
        length = next;
        rebuild();
        return;
      }
      const added = Array.from({ length: next - length }, () => size);
      sizes = [...sizes, ...added];
      length = next;
      rebuild();
    },
    getSize(at) {
      return sizes[at] ?? size;
    },
    setSize(at, nextSize) {
      if (at < 0 || at >= length) return false;
      const value = Math.max(1, nextSize);
      const previous = sizes[at] ?? size;
      if (value === previous) return true;
      sizes[at] = value;
      add(at, value - previous);
      return true;
    },
    getOffset(at) {
      if (at <= 0) return 0;
      return prefix(Math.min(at, length));
    },
    getTotalSize() {
      return prefix(length);
    },
    findIndexAtOffset(offset) {
      if (length === 0) return 0;
      const target = Math.max(0, offset);
      let low = 0;
      let high = length - 1;
      let result = 0;
      while (low <= high) {
        const mid = (low + high) >> 1;
        if (index.getOffset(mid + 1) <= target) {
          result = Math.min(mid + 1, length - 1);
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }
      return result;
    },
    getVisibleRange(scrollTop, viewportHeight, overscan = 0) {
      if (length === 0) return { start: 0, end: 0, offsetTop: 0 };
      const top = Math.max(0, scrollTop);
      const bottom = top + Math.max(0, viewportHeight);
      const extra = Math.max(0, overscan);
      let start = index.findIndexAtOffset(top);
      if (top < index.getOffset(start)) start = Math.max(0, start - 1);
      start = Math.max(0, start - extra);
      let end = index.findIndexAtOffset(bottom);
      if (bottom > index.getOffset(end)) end += 1;
      end = Math.min(length, end + extra);
      return {
        start,
        end: Math.max(end, Math.min(start + 1, length)),
        offsetTop: index.getOffset(start),
      };
    },
  };
  return index;
}
