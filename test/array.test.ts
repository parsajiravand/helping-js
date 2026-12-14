import { describe, expect, it } from 'vitest';
import {
  arrayAt,
  arrayBetween,
  arrayDiff,
  arrayDistinct,
  arrayFilter,
  arrayFirst,
  arrayFlat,
  arrayLast,
  arrayRemove,
  arrayRemoveBySortedIndexes,
  arrayWithout,
  arrayWithoutEnd,
  getArrayItemSiblingsByOffsets,
  groupArray,
  indexesOf,
  splitArray,
  toArrayIfNot,
} from '../src/array';

describe('arrayRemove', () => {
  it('removes only the first occurrence, in place', () => {
    const arr = [1, 2, 3, 2];
    expect(arrayRemove(arr, 2)).toBe(arr);
    expect(arr).toEqual([1, 3, 2]);
  });

  it('leaves the array unchanged when the item is missing', () => {
    const arr = ['a', 'b'];
    expect(arrayRemove(arr, 'z')).toEqual(['a', 'b']);
    expect(arrayRemove([], 'z')).toEqual([]);
  });

  it('matches objects by reference', () => {
    const target = { id: 1 };
    const lookalike = { id: 1 };
    const arr = [lookalike, target];
    arrayRemove(arr, target);
    expect(arr).toHaveLength(1);
    expect(arr[0]).toBe(lookalike);
  });
});

describe('arrayRemoveBySortedIndexes', () => {
  it('removes the items at the given ascending indexes, in place', () => {
    const arr = ['a', 'b', 'c', 'd', 'e'];
    expect(arrayRemoveBySortedIndexes(arr, [0, 2, 4])).toBe(arr);
    expect(arr).toEqual(['b', 'd']);
  });

  it('removes adjacent indexes', () => {
    expect(arrayRemoveBySortedIndexes([0, 1, 2, 3, 4], [1, 2, 3])).toEqual([0, 4]);
  });

  it('is a no-op for an empty index list', () => {
    expect(arrayRemoveBySortedIndexes([1, 2], [])).toEqual([1, 2]);
  });

  it('ignores indexes past the end', () => {
    expect(arrayRemoveBySortedIndexes([1, 2, 3], [1, 10])).toEqual([1, 3]);
  });
});

describe('arrayAt', () => {
  const arr = ['a', 'b', 'c'];

  it('reads positive indexes', () => {
    expect(arrayAt(arr, 0)).toBe('a');
    expect(arrayAt(arr, 2)).toBe('c');
  });

  it('counts negative indexes from the end', () => {
    expect(arrayAt(arr, -1)).toBe('c');
    expect(arrayAt(arr, -3)).toBe('a');
  });

  it('returns undefined out of range', () => {
    expect(arrayAt(arr, 3)).toBeUndefined();
    expect(arrayAt(arr, -4)).toBeUndefined();
    expect(arrayAt([], 0)).toBeUndefined();
    expect(arrayAt([], -1)).toBeUndefined();
  });
});

describe('arrayFirst / arrayLast', () => {
  it('return the first and last items', () => {
    expect(arrayFirst([1, 2, 3])).toBe(1);
    expect(arrayLast([1, 2, 3])).toBe(3);
    expect(arrayFirst(['only'])).toBe('only');
    expect(arrayLast(['only'])).toBe('only');
  });

  it('return undefined for an empty array', () => {
    expect(arrayFirst([])).toBeUndefined();
    expect(arrayLast([])).toBeUndefined();
  });
});

describe('arrayDiff', () => {
  it('returns two empty arrays for equal multisets in any order', () => {
    expect(arrayDiff([3, 1, 2, 1], [1, 2, 1, 3])).toEqual([[], []]);
    expect(arrayDiff([], [])).toEqual([[], []]);
  });

  it('does not mutate its inputs', () => {
    const a = [1, 1, 2];
    const b = [2, 3];
    arrayDiff(a, b);
    expect(a).toEqual([1, 1, 2]);
    expect(b).toEqual([2, 3]);
  });

  it('does not treat values of different types as equal', () => {
    expect(arrayDiff<unknown>([1, 'x'], ['1', 'x'])).toEqual([[1], ['1']]);
  });
});

describe('indexesOf', () => {
  it('returns every index of the item', () => {
    expect(indexesOf(['a', 'b', 'a', 'c', 'a'], 'a')).toEqual([0, 2, 4]);
  });

  it('returns [] when the item is absent or the array is empty', () => {
    expect(indexesOf([1, 2, 3], 4)).toEqual([]);
    expect(indexesOf([], 1)).toEqual([]);
  });

  it('uses strict equality', () => {
    expect(indexesOf<unknown>([1, '1', 1, true], 1)).toEqual([0, 2]);
  });
});

describe('getArrayItemSiblingsByOffsets', () => {
  const rows = ['a', 'b', 'c', 'd', 'e'];

  it('returns the items at the given offsets from the item', () => {
    expect(getArrayItemSiblingsByOffsets(rows, 'c', [-1, 1])).toEqual(['b', 'd']);
    expect(getArrayItemSiblingsByOffsets(rows, 'c', [-2, 0, 2])).toEqual(['a', 'c', 'e']);
    expect(getArrayItemSiblingsByOffsets(rows, 'b', [3])).toEqual(['e']);
  });

  it('returns [] for no offsets', () => {
    expect(getArrayItemSiblingsByOffsets(rows, 'c', [])).toEqual([]);
  });

  it('returns [] when the item is not in the array', () => {
    expect(getArrayItemSiblingsByOffsets(rows, 'z', [-1, 1])).toEqual([]);
  });

  it('keeps one slot per offset, with undefined past either end', () => {
    // 3.0.0 dropped missing neighbours, so `[prev, next]` shifted at the edges.
    expect(getArrayItemSiblingsByOffsets(rows, 'a', [-1, 1])).toEqual([undefined, 'b']);
    expect(getArrayItemSiblingsByOffsets(rows, 'e', [-1, 1])).toEqual(['d', undefined]);
    expect(getArrayItemSiblingsByOffsets(rows, 'c', [-9, 9])).toEqual([undefined, undefined]);
  });
});

describe('toArrayIfNot', () => {
  it('returns an array unchanged (same reference)', () => {
    const arr = [1, 2];
    expect(toArrayIfNot(arr)).toBe(arr);
    const empty: number[] = [];
    expect(toArrayIfNot(empty)).toBe(empty);
  });

  it('wraps a single value', () => {
    expect(toArrayIfNot('id')).toEqual(['id']);
    expect(toArrayIfNot(0)).toEqual([0]);
    expect(toArrayIfNot(null)).toEqual([null]);
    const obj = { a: 1 };
    expect(toArrayIfNot(obj)[0]).toBe(obj);
  });
});

describe('splitArray', () => {
  it('splits into chunks of n with a shorter last chunk', () => {
    expect(splitArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(splitArray([1, 2, 3, 4, 5, 6], 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ]);
  });

  it('returns a single chunk when n is at least the length', () => {
    expect(splitArray([1, 2, 3], 3)).toEqual([[1, 2, 3]]);
    expect(splitArray([1, 2, 3], 10)).toEqual([[1, 2, 3]]);
  });

  it('returns one chunk per item when n is 1', () => {
    expect(splitArray(['a', 'b'], 1)).toEqual([['a'], ['b']]);
  });

  it('returns [] for an empty array', () => {
    expect(splitArray([], 3)).toEqual([]);
  });

  it('does not mutate the input', () => {
    const arr = [1, 2, 3];
    splitArray(arr, 2);
    expect(arr).toEqual([1, 2, 3]);
  });

  it('returns [] for a chunk size below 1 instead of looping forever', () => {
    // 3.0.0 never finished for 0 or a negative size and ran out of memory.
    expect(splitArray([1, 2, 3], 0)).toEqual([]);
    expect(splitArray([1, 2, 3], -2)).toEqual([]);
    expect(splitArray([1, 2, 3], 0.5)).toEqual([]);
    expect(splitArray([1, 2, 3], NaN)).toEqual([]);
  });

  it('rounds a fractional chunk size down', () => {
    expect(splitArray([1, 2, 3, 4, 5], 2.9)).toEqual([[1, 2], [3, 4], [5]]);
    expect(splitArray([1, 2], Infinity)).toEqual([[1, 2]]);
  });
});

describe('groupArray', () => {
  /** Asserts the documented contract: `groupCount` groups, order kept, sizes within one. */
  function expectEvenGroups<T>(arr: T[], groupCount: number): void {
    const groups = groupArray(arr, groupCount);
    expect(groups).toHaveLength(groupCount);
    expect(groups.flat()).toEqual(arr);
    const sizes = groups.map((g) => g.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  }

  it('splits evenly divisible input into equal groups', () => {
    expect(groupArray([1, 2, 3, 4, 5, 6], 3)).toEqual([
      [1, 2],
      [3, 4],
      [5, 6],
    ]);
    expect(groupArray([1, 2, 3, 4], 2)).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  it('keeps group sizes within one of each other', () => {
    expectEvenGroups([1, 2, 3, 4, 5], 3);
    expectEvenGroups([1, 2, 3, 4, 5, 6, 7], 4);
  });

  it('returns groupCount groups even with fewer items than groups', () => {
    expectEvenGroups([1, 2], 3);
    expect(groupArray([], 2)).toEqual([[], []]);
  });

  it('returns everything in one group when groupCount is 1', () => {
    expect(groupArray([1, 2, 3], 1)).toEqual([[1, 2, 3]]);
  });

  it('spreads the remainder over the first groups instead of leaving groups empty', () => {
    // 3.0.0 used ceil-sized groups: [[1, 2], [3, 4], [5], []] and sizes 3, 3, 3, 1.
    expect(groupArray([1, 2, 3, 4, 5], 4)).toEqual([[1, 2], [3], [4], [5]]);
    expect(groupArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8],
      [9, 10],
    ]);
    for (let length = 0; length <= 30; length++) {
      const arr = Array.from({ length }, (_, i) => i);
      for (let groupCount = 1; groupCount <= 12; groupCount++) {
        expectEvenGroups(arr, groupCount);
        if (length >= groupCount) {
          expect(groupArray(arr, groupCount).every((g) => g.length > 0)).toBe(true);
        }
      }
    }
  });

  it('returns [] when groupCount is below 1 or not finite', () => {
    expect(groupArray([1, 2], 0)).toEqual([]);
    expect(groupArray([1, 2], -1)).toEqual([]);
    expect(groupArray([1, 2], NaN)).toEqual([]);
    expect(groupArray([1, 2], Infinity)).toEqual([]);
    expect(groupArray([1, 2, 3], 2.5)).toEqual([[1, 2], [3]]);
  });
});

describe('arrayDistinct', () => {
  it('keeps the first occurrence of each item, in order', () => {
    expect(arrayDistinct(['b', 'a', 'b', 'c', 'a'])).toEqual(['b', 'a', 'c']);
  });

  it('uses SameValueZero: NaN is deduplicated, objects compare by reference', () => {
    expect(arrayDistinct([NaN, NaN, 1])).toEqual([NaN, 1]);
    const obj = { a: 1 };
    const result = arrayDistinct([obj, obj, { a: 1 }]);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(obj);
  });

  it('returns a new array and leaves the input alone', () => {
    const arr = [1, 1];
    const result = arrayDistinct(arr);
    expect(result).not.toBe(arr);
    expect(arr).toEqual([1, 1]);
    expect(arrayDistinct([])).toEqual([]);
  });
});

describe('arrayBetween', () => {
  it('keeps items within [start, end], inclusive, in order', () => {
    expect(arrayBetween([20, 1, 5, 10, 15], 5, 15)).toEqual([5, 10, 15]);
  });

  it('works with negative and fractional values', () => {
    expect(arrayBetween([-3, -1.5, 0, 0.5, 2.5], -2, 1)).toEqual([-1.5, 0, 0.5]);
  });

  it('returns [] when nothing is in range or start > end', () => {
    expect(arrayBetween([1, 2, 3], 10, 20)).toEqual([]);
    expect(arrayBetween([1, 2, 3], 3, 1)).toEqual([]);
    expect(arrayBetween([], 0, 1)).toEqual([]);
  });
});

describe('arrayWithoutEnd', () => {
  it('drops the last n items without mutating the input', () => {
    const arr = [1, 2, 3, 4];
    expect(arrayWithoutEnd(arr, 1)).toEqual([1, 2, 3]);
    expect(arrayWithoutEnd(arr, 3)).toEqual([1]);
    expect(arrayWithoutEnd(arr, 4)).toEqual([]);
    expect(arr).toEqual([1, 2, 3, 4]);
  });

  it('returns [] when n is larger than the array', () => {
    // 3.0.0 sliced to a negative end, so dropping 5 of 4 items kept 3 of them.
    expect(arrayWithoutEnd([1, 2, 3, 4], 5)).toEqual([]);
    expect(arrayWithoutEnd([1, 2, 3, 4], 100)).toEqual([]);
  });

  it('returns a copy when n is 0', () => {
    const arr = [1, 2];
    const result = arrayWithoutEnd(arr, 0);
    expect(result).toEqual([1, 2]);
    expect(result).not.toBe(arr);
  });

  it('returns [] for an empty array', () => {
    expect(arrayWithoutEnd([], 0)).toEqual([]);
  });
});

describe('arrayFlat', () => {
  const nested = [1, [2, [3, [4]]]];

  it('flattens one level by default', () => {
    expect(arrayFlat(nested)).toEqual([1, 2, [3, [4]]]);
  });

  it('flattens to the requested depth', () => {
    expect(arrayFlat(nested, 0)).toEqual([1, [2, [3, [4]]]]);
    expect(arrayFlat(nested, 2)).toEqual([1, 2, 3, [4]]);
    expect(arrayFlat(nested, Infinity)).toEqual([1, 2, 3, 4]);
  });

  it('returns a new array', () => {
    const flat = [1, 2];
    expect(arrayFlat(flat)).not.toBe(flat);
    expect(arrayFlat(flat)).toEqual([1, 2]);
  });
});

describe('arrayFilter', () => {
  it('filters with (item, index, array) into a new array', () => {
    const arr = ['a', 'b', 'c', 'd'];
    const seen: Array<[string, number, readonly string[]]> = [];
    const result = arrayFilter(arr, (item, index, array) => {
      seen.push([item, index, array]);
      return index % 2 === 0;
    });
    expect(result).toEqual(['a', 'c']);
    expect(result).not.toBe(arr);
    expect(seen.map(([item, index]) => `${item}${index}`)).toEqual(['a0', 'b1', 'c2', 'd3']);
    expect(seen.every(([, , array]) => array === arr)).toBe(true);
  });

  it('returns [] when nothing matches', () => {
    expect(arrayFilter([1, 2], () => false)).toEqual([]);
  });
});

describe('arrayWithout', () => {
  it('removes every occurrence of each given item', () => {
    expect(arrayWithout([1, 2, 3, 2, 4, 1], 1, 2)).toEqual([3, 4]);
  });

  it('returns a copy and leaves the input alone', () => {
    const arr = [1, 2, 3];
    const result = arrayWithout(arr, 2);
    expect(result).toEqual([1, 3]);
    expect(arr).toEqual([1, 2, 3]);
    const copy = arrayWithout(arr);
    expect(copy).toEqual([1, 2, 3]);
    expect(copy).not.toBe(arr);
  });

  it('removes NaN and matches objects by reference', () => {
    expect(arrayWithout([NaN, 1, NaN], NaN)).toEqual([1]);
    const obj = { a: 1 };
    const result = arrayWithout([obj, { a: 1 }], obj);
    expect(result).toEqual([{ a: 1 }]);
    expect(result[0]).not.toBe(obj);
  });
});
