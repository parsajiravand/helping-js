/**
 * Function composition helpers (ported from helper-js).
 *
 * @module helping-js/core/function
 */

import { setOwn } from './_internal';

/** Return `valueOrGetter(...args)` when it is a function, otherwise the value itself. */
export function resolveValueOrGetter<T>(
  valueOrGetter: T | ((...args: unknown[]) => T),
  ...args: unknown[]
): T {
  return typeof valueOrGetter === 'function'
    ? (valueOrGetter as (...a: unknown[]) => T)(...args)
    : valueOrGetter;
}

/** Wrap `fn` so that it runs at most `count` times. */
export function executeWithCount<T extends unknown[]>(
  fn: (...args: T) => unknown,
  count: number
): (...args: T) => unknown {
  let n = 0;
  return (...args: T): unknown => {
    if (n >= count) return undefined;
    n++;
    return fn(...args);
  };
}

/**
 * Poll `getValue` every `interval` ms and call `fn` when the value changes, compared with
 * `Object.is` (so a value that stays `NaN` is not a change). Returns a stop function.
 */
export function watchChange<T>(
  getValue: () => T,
  fn: (value: T) => void,
  interval = 100
): () => void {
  let last = getValue();
  const id = setInterval(() => {
    const cur = getValue();
    if (!Object.is(cur, last)) {
      last = cur;
      fn(cur);
    }
  }, interval);
  return () => clearInterval(id);
}

export function bindContext<T extends (...args: never[]) => unknown>(fn: T, ctx: unknown): T {
  return fn.bind(ctx) as T;
}

export function applyFinally<T extends unknown[]>(
  fn: (...args: T) => Promise<unknown>,
  onFinally: unknown
): (...args: T) => Promise<unknown> {
  return async (...args: T): Promise<unknown> => {
    try {
      return await fn(...args);
    } finally {
      await resolveValueOrGetter(onFinally);
    }
  };
}

/** Call every function with the same arguments; return the last result. */
export function joinFunctionsByResult<T extends unknown[]>(
  ...fns: Array<(...args: T) => unknown>
): (...args: T) => unknown {
  return (...args: T): unknown => {
    let r: unknown;
    for (const fn of fns) {
      r = fn(...args);
    }
    return r;
  };
}

/** Pipe: each function receives the previous result. */
export function joinFunctionsByNext(
  ...fns: Array<(arg: unknown) => unknown>
): (initial: unknown) => unknown {
  return (initial: unknown): unknown => {
    let r = initial;
    for (const fn of fns) {
      r = fn(r);
    }
    return r;
  };
}

/** Objects created by `{}`, `Object.create(null)` or another realm's `Object`. */
function isPlainData(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value) as object | null;
  return proto === null || Object.getPrototypeOf(proto) === null;
}

/**
 * Deep-map a tree of plain objects and arrays into a new tree; the input is not changed.
 *
 * Works bottom-up, like a `JSON.parse` reviver: each nested plain object or array is
 * rebuilt first, then `mapper(value, key, parent)` is called for every object key with
 * that rebuilt value, where `parent` is the input object holding the key. What the
 * mapper returns is used as is and never walked again. Array items are traversed but
 * not passed to the mapper. Other objects (`Date`, `Map`, class instances, ...) are
 * handed to the mapper unchanged and are not traversed. The input must not have cycles.
 */
export function mapObjectTree(
  obj: unknown,
  mapper: (value: unknown, key: string, parent: unknown) => unknown
): unknown {
  const walk = (o: unknown): unknown => {
    if (Array.isArray(o)) return o.map((x) => walk(x));
    if (!isPlainData(o)) return o;
    const next: Record<string, unknown> = {};
    for (const k of Object.keys(o)) {
      setOwn(next, k, mapper(walk(o[k]), k, o));
    }
    return next;
  };
  return walk(obj);
}
