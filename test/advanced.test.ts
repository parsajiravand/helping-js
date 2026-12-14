import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ArrayKeyMap,
  Cache,
  attachCache,
  binarySearch,
  easeInOutQuad,
  resolveArgsByType,
  windowLoaded,
} from '../src/advanced';

describe('binarySearch', () => {
  it('finds every item of a sorted array, including the ends', () => {
    const arr = [1, 3, 5, 7, 9, 11];
    arr.forEach((value, index) => {
      expect(binarySearch(arr, value)).toBe(index);
    });
  });

  it('returns -1 for values that are absent', () => {
    const arr = [1, 3, 5, 7];
    expect(binarySearch(arr, 0)).toBe(-1);
    expect(binarySearch(arr, 4)).toBe(-1);
    expect(binarySearch(arr, 8)).toBe(-1);
    expect(binarySearch([], 1)).toBe(-1);
  });

  it('works with negative and fractional numbers', () => {
    const arr = [-10, -2.5, 0, 0.5, 3];
    expect(binarySearch(arr, -2.5)).toBe(1);
    expect(binarySearch(arr, 0)).toBe(2);
    expect(binarySearch(arr, -3)).toBe(-1);
  });

  it('uses a custom comparator', () => {
    const users = [{ id: 2 }, { id: 5 }, { id: 9 }];
    expect(binarySearch(users, { id: 9 }, (a, b) => a.id - b.id)).toBe(2);
    expect(binarySearch(users, { id: 6 }, (a, b) => a.id - b.id)).toBe(-1);

    const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
    expect(binarySearch(['apple', 'kiwi', 'pear'], 'kiwi', byText)).toBe(1);
  });
});

describe('ArrayKeyMap', () => {
  interface User {
    id: number;
    name: string;
  }

  it('stores items under keyFn(item)', () => {
    const map = new ArrayKeyMap<User>((u) => u.id);
    const ann = { id: 1, name: 'Ann' };
    expect(map.set(ann)).toBe(map);
    expect(map.get(1)).toBe(ann);
    expect(map.has(1)).toBe(true);
    expect(map.get(2)).toBeUndefined();
    expect(map.has(2)).toBe(false);
  });

  it('replaces an item that has the same key', () => {
    const map = new ArrayKeyMap<User>((u) => u.id);
    const updated = { id: 1, name: 'Ann B.' };
    map.set({ id: 1, name: 'Ann' }).set(updated);
    expect(map.get(1)).toBe(updated);
    expect(map.values()).toEqual([updated]);
  });

  it('deletes by key', () => {
    const map = new ArrayKeyMap<User>((u) => u.name);
    map.set({ id: 1, name: 'Ann' });
    expect(map.delete('Ann')).toBe(true);
    expect(map.delete('Ann')).toBe(false);
    expect(map.has('Ann')).toBe(false);
  });

  it('values() returns the items in insertion order as a new array', () => {
    const map = new ArrayKeyMap<User>((u) => u.id);
    const a = { id: 2, name: 'a' };
    const b = { id: 1, name: 'b' };
    map.set(a).set(b);
    const values = map.values();
    expect(values).toEqual([a, b]);
    values.pop();
    expect(map.values()).toHaveLength(2);
    expect(new ArrayKeyMap<User>((u) => u.id).values()).toEqual([]);
  });
});

describe('Cache', () => {
  it('stores and returns values', () => {
    const cache = new Cache<number>(3);
    expect(cache.set('a', 1)).toBe(cache);
    expect(cache.get('a')).toBe(1);
    expect(cache.has('a')).toBe(true);
    expect(cache.get('missing')).toBeUndefined();
    expect(cache.has('missing')).toBe(false);
  });

  it('evicts the oldest entry once maxSize is exceeded', () => {
    const cache = new Cache<number>(2);
    cache.set('a', 1).set('b', 2).set('c', 3);
    expect(cache.has('a')).toBe(false);
    expect(cache.get('b')).toBe(2);
    expect(cache.get('c')).toBe(3);
  });

  it('set() on an existing key replaces the value and refreshes it', () => {
    const cache = new Cache<number>(2);
    cache.set('a', 1).set('b', 2).set('a', 10).set('c', 3);
    expect(cache.get('a')).toBe(10);
    expect(cache.has('b')).toBe(false);
    expect(cache.has('c')).toBe(true);
  });

  it('get() of a missing key does not disturb the order', () => {
    const cache = new Cache<number>(2);
    cache.set('a', 1).set('b', 2);
    cache.get('missing');
    cache.set('c', 3);
    expect(cache.has('a')).toBe(false);
    expect(cache.has('b')).toBe(true);
  });

  it('can store undefined', () => {
    const cache = new Cache<number | undefined>(2);
    cache.set('u', undefined);
    expect(cache.has('u')).toBe(true);
    expect(cache.get('u')).toBeUndefined();
  });

  it('holds 100 entries by default', () => {
    const cache = new Cache<number>();
    for (let i = 0; i < 100; i++) cache.set(String(i), i);
    expect(cache.has('0')).toBe(true);
    cache.set('100', 100);
    expect(cache.has('0')).toBe(false);
    expect(cache.has('1')).toBe(true);
    expect(cache.has('100')).toBe(true);
  });

  it('stores nothing when maxSize is 0', () => {
    const cache = new Cache<number>(0);
    cache.set('a', 1);
    expect(cache.has('a')).toBe(false);
  });

  it('stores nothing for a negative or NaN maxSize instead of hanging', () => {
    // 3.0.0 looped forever in `set` once the cache was empty but still "over" -1.
    for (const size of [-1, -100, NaN]) {
      const cache = new Cache<number>(size);
      expect(cache.set('a', 1)).toBe(cache);
      expect(cache.has('a')).toBe(false);
    }
  });

  it('rounds a fractional maxSize down and never evicts with Infinity', () => {
    const small = new Cache<number>(2.5);
    small.set('a', 1).set('b', 2).set('c', 3);
    expect([small.has('a'), small.has('b'), small.has('c')]).toEqual([false, true, true]);

    const unbounded = new Cache<number>(Infinity);
    for (let i = 0; i < 1000; i++) unbounded.set(String(i), i);
    expect(unbounded.has('0')).toBe(true);
  });
});

describe('attachCache', () => {
  it('memoizes per argument list', () => {
    const fn = vi.fn((a: number, b: number) => a + b);
    const add = attachCache(fn);
    expect(add(1, 2)).toBe(3);
    expect(add(2, 1)).toBe(3);
    expect(add(1, 2)).toBe(3);
    expect(add(2, 1)).toBe(3);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('treats structurally equal object arguments as the same call', () => {
    const fn = vi.fn((o: { id: number }) => o.id * 2);
    const double = attachCache(fn);
    expect(double({ id: 2 })).toBe(4);
    expect(double({ id: 2 })).toBe(4);
    expect(double({ id: 3 })).toBe(6);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('caches undefined results', () => {
    const fn = vi.fn((): undefined => undefined);
    const cached = attachCache(fn);
    expect(cached()).toBeUndefined();
    expect(cached()).toBeUndefined();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('stores results in the given Cache, under JSON.stringify(args)', () => {
    const cache = new Cache<number>(1);
    const fn = vi.fn((n: number) => n * n);
    const square = attachCache(fn, cache);
    expect(square(2)).toBe(4);
    expect(cache.get(JSON.stringify([2]))).toBe(4);
    square(3);
    square(2);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('does not cache a call that throws', () => {
    let fail = true;
    const fn = vi.fn((n: number) => {
      if (fail) throw new Error('flaky');
      return n;
    });
    const cached = attachCache(fn);
    expect(() => cached(1)).toThrow('flaky');
    fail = false;
    expect(cached(1)).toBe(1);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('easeInOutQuad', () => {
  it('maps 0, 0.5 and 1 onto themselves', () => {
    expect(easeInOutQuad(0)).toBe(0);
    expect(easeInOutQuad(0.5)).toBe(0.5);
    expect(easeInOutQuad(1)).toBe(1);
  });

  it('accelerates in the first half and decelerates in the second', () => {
    expect(easeInOutQuad(0.25)).toBeCloseTo(0.125, 12);
    expect(easeInOutQuad(0.75)).toBeCloseTo(0.875, 12);
  });

  it('is symmetric around the midpoint and increasing', () => {
    let previous = -Infinity;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      expect(easeInOutQuad(t) + easeInOutQuad(1 - t)).toBeCloseTo(1, 12);
      expect(easeInOutQuad(t)).toBeGreaterThan(previous);
      previous = easeInOutQuad(t);
    }
  });
});

describe('resolveArgsByType', () => {
  const callback = (): number => 1;

  it('matches args to types in order, leaving skipped types undefined', () => {
    const types = ['string', 'number', 'function'];
    expect(resolveArgsByType(['name', 5, callback], types)).toEqual(['name', 5, callback]);
    expect(resolveArgsByType(['name', callback], types)).toEqual(['name', undefined, callback]);
    expect(resolveArgsByType([5, callback], types)).toEqual([undefined, 5, callback]);
    expect(resolveArgsByType([callback], types)).toEqual([undefined, undefined, callback]);
  });

  it('fills missing trailing args with undefined', () => {
    expect(resolveArgsByType(['a'], ['string', 'number', 'object'])).toEqual([
      'a',
      undefined,
      undefined,
    ]);
    expect(resolveArgsByType([], ['string'])).toEqual([undefined]);
  });

  it('matches objects and arrays as "object"', () => {
    const options = { verbose: true };
    const list = [1, 2];
    const result = resolveArgsByType([options, list], ['object', 'object']);
    expect(result[0]).toBe(options);
    expect(result[1]).toBe(list);
  });

  it('drops args beyond the type list', () => {
    expect(resolveArgsByType(['a', 'b'], ['string'])).toEqual(['a']);
    expect(resolveArgsByType(['a'], [])).toEqual([]);
  });

  it('matches every typeof name, not only string, number, function and object', () => {
    // 3.0.0 never matched 'boolean', 'bigint', 'symbol' or 'undefined'.
    const sym = Symbol('id');
    expect(resolveArgsByType(['#app', true], ['string', 'number', 'boolean'])).toEqual([
      '#app',
      undefined,
      true,
    ]);
    expect(resolveArgsByType([10n, sym], ['bigint', 'symbol'])).toEqual([10n, sym]);
    expect(resolveArgsByType([undefined, 'x'], ['undefined', 'string'])).toEqual([undefined, 'x']);
  });

  it('does not match null as "object"', () => {
    expect(resolveArgsByType([null], ['object'])).toEqual([undefined]);
  });
});

describe('windowLoaded', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resolves right away outside the browser', async () => {
    expect(typeof document).toBe('undefined');
    await expect(windowLoaded()).resolves.toBeUndefined();
  });

  it('resolves right away when the document has already loaded', async () => {
    const addEventListener = vi.fn();
    vi.stubGlobal('document', { readyState: 'complete' });
    vi.stubGlobal('window', { addEventListener });
    await expect(windowLoaded()).resolves.toBeUndefined();
    expect(addEventListener).not.toHaveBeenCalled();
  });

  it('waits for the window load event while the document is loading', async () => {
    let fireLoad: () => void = () => undefined;
    const addEventListener = vi.fn((_type: string, listener: () => void) => {
      fireLoad = listener;
    });
    vi.stubGlobal('document', { readyState: 'loading' });
    vi.stubGlobal('window', { addEventListener });

    let loaded = false;
    const p = windowLoaded().then(() => {
      loaded = true;
    });
    await Promise.resolve();
    await Promise.resolve();
    expect(loaded).toBe(false);
    expect(addEventListener).toHaveBeenCalledTimes(1);
    expect(addEventListener).toHaveBeenCalledWith('load', expect.any(Function), { once: true });

    fireLoad();
    await p;
    expect(loaded).toBe(true);
  });
});
