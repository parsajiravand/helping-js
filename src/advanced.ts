/**
 * Advanced utilities: search, caches, easing (ported from helper-js).
 *
 * @module helping-js/core/advanced
 */

/** Index of `target` in a sorted array, or -1. */
export function binarySearch<T>(
  arr: readonly T[],
  target: T,
  compare: (a: T, b: T) => number = (a, b) => (a as unknown as number) - (b as unknown as number)
): number {
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = compare(arr[mid] as T, target);
    if (c === 0) return mid;
    if (c < 0) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

/** Map that derives each item's key with `keyFn`. */
export class ArrayKeyMap<T> {
  private _keyFn: (item: T) => string | number;
  private _map: Map<string | number, T>;

  constructor(keyFn: (item: T) => string | number) {
    this._keyFn = keyFn;
    this._map = new Map();
  }

  set(item: T): this {
    const k = this._keyFn(item);
    this._map.set(k, item);
    return this;
  }

  get(key: string | number): T | undefined {
    return this._map.get(key);
  }

  has(key: string | number): boolean {
    return this._map.has(key);
  }

  delete(key: string | number): boolean {
    return this._map.delete(key);
  }

  values(): T[] {
    return [...this._map.values()];
  }
}

/**
 * Small LRU cache: the least recently used entry is evicted beyond `maxSize`.
 * A `maxSize` of 0 (or a negative or `NaN` one) keeps nothing; `Infinity` never evicts.
 */
export class Cache<T = unknown> {
  private _max: number;
  private _m: Map<string, T>;

  constructor(maxSize = 100) {
    // Normalised so that the eviction loop in `set` always terminates.
    this._max = Math.max(0, Math.floor(maxSize)) || 0;
    this._m = new Map();
  }

  has(key: string): boolean {
    return this._m.has(key);
  }

  get(key: string): T | undefined {
    if (!this._m.has(key)) return undefined;
    const v = this._m.get(key) as T;
    this._m.delete(key);
    this._m.set(key, v);
    return v;
  }

  set(key: string, value: T): this {
    if (this._m.has(key)) this._m.delete(key);
    this._m.set(key, value);
    while (this._m.size > this._max) {
      const first = this._m.keys().next().value as string;
      this._m.delete(first);
    }
    return this;
  }
}

/** Memoize `fn` by `JSON.stringify(args)` using an LRU {@link Cache}. */
export function attachCache<T extends unknown[], R>(
  fn: (...args: T) => R,
  cache: Cache<R> = new Cache<R>()
): (...args: T) => R {
  return (...args: T): R => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key) as R;
    const v = fn(...args);
    cache.set(key, v);
    return v;
  };
}

export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

/**
 * Match loosely ordered arguments to a list of `typeof` names, for functions with
 * optional leading parameters: each name takes the next argument when it has that type,
 * and is `undefined` otherwise. `'object'` does not match `null`.
 *
 * `resolveArgsByType(['#app', true], ['string', 'number', 'boolean'])` is
 * `['#app', undefined, true]`.
 */
export function resolveArgsByType(args: readonly unknown[], types: readonly string[]): unknown[] {
  const r: unknown[] = [];
  let i = 0;
  for (const t of types) {
    const arg = args[i];
    const matches =
      i < args.length &&
      (t === 'object' ? arg !== null && typeof arg === 'object' : typeof arg === t);
    if (matches) {
      r.push(arg);
      i++;
    } else {
      r.push(undefined);
    }
  }
  return r;
}

/** Resolves once the window `load` event has fired (immediately outside browsers). */
export function windowLoaded(): Promise<void> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    window.addEventListener('load', resolve as unknown as EventListener, { once: true });
  });
}
