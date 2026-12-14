/**
 * Function composition helpers (ported from helper-js).
 *
 * @module helping-js/core/function
 */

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

/** Poll `getValue` every `interval` ms and call `fn` on change. Returns a stop function. */
export function watchChange<T>(
  getValue: () => T,
  fn: (value: T) => void,
  interval = 100
): () => void {
  let last = getValue();
  const id = setInterval(() => {
    const cur = getValue();
    if (cur !== last) {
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

/** Deep-map the values of an object tree (arrays are traversed, not mapped). */
export function mapObjectTree(
  obj: unknown,
  mapper: (value: unknown, key: string, parent: unknown) => unknown
): unknown {
  if (obj == null || typeof obj !== 'object') return obj;
  const walk = (o: unknown): unknown => {
    if (o == null || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map((x) => walk(x));
    const next: Record<string, unknown> = {};
    for (const k of Object.keys(o)) {
      next[k] = walk(mapper((o as Record<string, unknown>)[k], k, o));
    }
    return next;
  };
  return walk(obj);
}
