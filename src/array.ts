/**
 * Array helpers (ported from helper-js).
 *
 * @module helping-js/core/array
 */

import { isArray } from './types';

/** Remove the first occurrence of `item` in place. Returns the same array. */
export function arrayRemove<T>(arr: T[], item: T): T[] {
  const i = arr.indexOf(item);
  if (i >= 0) arr.splice(i, 1);
  return arr;
}

/** Remove items at the given ascending indexes in place. Returns the same array. */
export function arrayRemoveBySortedIndexes<T>(arr: T[], sortedIndexes: readonly number[]): T[] {
  for (let i = sortedIndexes.length - 1; i >= 0; i--) {
    arr.splice(sortedIndexes[i] as number, 1);
  }
  return arr;
}

/** Item at `index`; negative indexes count from the end. */
export function arrayAt<T>(arr: readonly T[], index: number): T | undefined {
  if (index < 0) index = arr.length + index;
  return arr[index];
}

export function arrayFirst<T>(arr: readonly T[]): T | undefined {
  return arr[0];
}

export function arrayLast<T>(arr: readonly T[]): T | undefined {
  return arr[arr.length - 1];
}

/**
 * Multiset difference of two arrays: `[onlyInA, onlyInB]`, keeping duplicates
 * (`arrayDiff([1, 1, 2], [1, 2, 2])` is `[[1], [2]]`).
 *
 * Inputs do not need to be sorted. Items are compared with SameValueZero (like
 * `Array#includes`), so `NaN` matches `NaN` and objects match by reference.
 * Each result keeps the order of its source array. Runs in O(a.length + b.length).
 */
export function arrayDiff<T>(a: readonly T[], b: readonly T[]): [T[], T[]] {
  // How many occurrences of each value in `b` are still unmatched.
  const unmatched = new Map<T, number>();
  for (const item of b) unmatched.set(item, (unmatched.get(item) ?? 0) + 1);

  const onlyInA: T[] = [];
  for (const item of a) {
    const n = unmatched.get(item);
    if (n) unmatched.set(item, n - 1);
    else onlyInA.push(item);
  }

  const onlyInB: T[] = [];
  for (const item of b) {
    const n = unmatched.get(item);
    if (n) {
      unmatched.set(item, n - 1);
      onlyInB.push(item);
    }
  }
  return [onlyInA, onlyInB];
}

/** All indexes at which `item` occurs. */
export function indexesOf<T>(arr: readonly T[], item: T): number[] {
  const r: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === item) r.push(i);
  }
  return r;
}

/**
 * The items at each offset from `item`, one result per offset, in the same order:
 * `getArrayItemSiblingsByOffsets(['a', 'b', 'c'], 'a', [-1, 1])` is `[undefined, 'b']`.
 * Offsets that fall outside the array give `undefined`. Returns `[]` when `item` is not
 * in `arr`.
 */
export function getArrayItemSiblingsByOffsets<T>(
  arr: readonly T[],
  item: T,
  offsets: readonly number[]
): Array<T | undefined> {
  const i = arr.indexOf(item);
  if (i < 0) return [];
  return offsets.map((o) => {
    const k = i + o;
    return k >= 0 && k < arr.length ? arr[k] : undefined;
  });
}

export function toArrayIfNot<T>(arrOrItem: T | T[]): T[] {
  return isArray(arrOrItem) ? (arrOrItem as T[]) : [arrOrItem as T];
}

/**
 * Split into chunks of `n` items; the last chunk may be shorter. A fractional `n` is
 * rounded down, and an `n` below 1 gives `[]` (like lodash `chunk`).
 */
export function splitArray<T>(arr: readonly T[], n: number): T[][] {
  const size = Math.floor(n);
  const r: T[][] = [];
  if (!(size >= 1)) return r;
  for (let i = 0; i < arr.length; i += size) {
    r.push(arr.slice(i, i + size));
  }
  return r;
}

/**
 * Split into `groupCount` groups whose sizes differ by at most one, keeping the order;
 * the larger groups come first (`groupArray([1, 2, 3, 4, 5], 4)` is
 * `[[1, 2], [3], [4], [5]]`). Groups are empty only when there are fewer items than
 * groups. A fractional `groupCount` is rounded down; one below 1 (or not finite) gives `[]`.
 */
export function groupArray<T>(arr: readonly T[], groupCount: number): T[][] {
  const count = Math.floor(groupCount);
  const r: T[][] = [];
  if (!(count >= 1 && Number.isFinite(count))) return r;
  const base = Math.floor(arr.length / count);
  const extra = arr.length % count;
  let start = 0;
  for (let i = 0; i < count; i++) {
    const end = start + base + (i < extra ? 1 : 0);
    r.push(arr.slice(start, end));
    start = end;
  }
  return r;
}

/** Unique items, first occurrence wins (SameValueZero). */
export function arrayDistinct<T>(arr: readonly T[]): T[] {
  return [...new Set(arr)];
}

/** Items `x` with `start <= x <= end`. */
export function arrayBetween<T>(arr: readonly T[], start: number, end: number): T[] {
  return arr.filter(
    (item) => (item as unknown as number) >= start && (item as unknown as number) <= end
  );
}

/** Copy without the last `n` items; `[]` when `n` is at least the length. */
export function arrayWithoutEnd<T>(arr: readonly T[], n: number): T[] {
  return arr.slice(0, Math.max(0, arr.length - n));
}

export function arrayFlat<T>(arr: readonly T[], depth = 1): T[] {
  return arr.flat(depth) as T[];
}

export function arrayFilter<T>(
  arr: readonly T[],
  fn: (item: T, index: number, array: readonly T[]) => boolean
): T[] {
  return arr.filter(fn);
}

/** Copy of `arr` without any of `items`. */
export function arrayWithout<T>(arr: readonly T[], ...items: T[]): T[] {
  const set = new Set(items);
  return arr.filter((x) => !set.has(x));
}
