/**
 * Array helpers (ported from helper-js; arrayDiff second branch aligned with first).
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
 * Compare two sorted arrays; returns [onlyInA, onlyInB] with multiplicity preserved.
 */
export function arrayDiff<T>(a: readonly T[], b: readonly T[]): [T[], T[]] {
  const r1: T[] = [];
  const r2: T[] = [];
  let ia = 0;
  let ib = 0;
  while (ia < a.length && ib < b.length) {
    const va = a[ia] as T;
    const vb = b[ib] as T;
    if (va < vb) {
      r1.push(va);
      ia++;
    } else if (va > vb) {
      r2.push(vb);
      ib++;
    } else {
      let na = 0;
      let nb = 0;
      while (ia + na < a.length && a[ia + na] === va) na++;
      while (ib + nb < b.length && b[ib + nb] === vb) nb++;
      const diff = na - nb;
      const item = va;
      ia += na;
      ib += nb;
      if (diff < 0) {
        if (diff === -1) r1.push(item);
        else r1.push(...new Array<T>(-diff).fill(item));
      } else if (diff > 0) {
        if (diff === 1) r2.push(item);
        else r2.push(...new Array<T>(diff).fill(item));
      }
    }
  }
  if (ia < a.length) r1.push(...a.slice(ia));
  if (ib < b.length) r2.push(...b.slice(ib));
  return [r1, r2];
}

/** All indexes at which `item` occurs. */
export function indexesOf<T>(arr: readonly T[], item: T): number[] {
  const r: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === item) r.push(i);
  }
  return r;
}

export function getArrayItemSiblingsByOffsets<T>(
  arr: readonly T[],
  item: T,
  offsets: readonly number[]
): T[] {
  const i = arr.indexOf(item);
  if (i < 0) return [];
  const r: T[] = [];
  for (const o of offsets) {
    const k = i + o;
    if (k >= 0 && k < arr.length) r.push(arr[k] as T);
  }
  return r;
}

export function toArrayIfNot<T>(arrOrItem: T | T[]): T[] {
  return isArray(arrOrItem) ? (arrOrItem as T[]) : [arrOrItem as T];
}

/** Split into chunks of `n` items. */
export function splitArray<T>(arr: readonly T[], n: number): T[][] {
  const r: T[][] = [];
  for (let i = 0; i < arr.length; i += n) {
    r.push(arr.slice(i, i + n));
  }
  return r;
}

/** Split into `groupCount` groups of (nearly) equal size. */
export function groupArray<T>(arr: readonly T[], groupCount: number): T[][] {
  const r: T[][] = [];
  const n = Math.ceil(arr.length / groupCount);
  for (let i = 0; i < groupCount; i++) {
    r.push(arr.slice(i * n, (i + 1) * n));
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

export function arrayWithoutEnd<T>(arr: readonly T[], n: number): T[] {
  return arr.slice(0, arr.length - n);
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
