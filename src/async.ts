/**
 * Async / promise helpers (ported from helper-js; debounceImmediate uses spread args).
 *
 * @module helping-js/core/async
 */

import { splitArray } from './array';
import { isFunction } from './types';

type Timer = ReturnType<typeof setTimeout>;

/** Resolve with `value` after `ms` milliseconds. */
export function promiseTimeout<T>(ms: number, value?: T): Promise<T> {
  return new Promise<T>((resolve) => {
    setTimeout(() => resolve(value as T), ms);
  });
}

/**
 * Observe a promise synchronously: the returned getter yields the resolved value,
 * throws the rejection reason, or returns `undefined` while pending.
 */
export function promisePin<T>(promise: PromiseLike<T>): () => T | undefined {
  let settled = false;
  let failed = false;
  let result: T | undefined;
  let err: unknown;
  promise.then(
    (v) => {
      settled = true;
      result = v;
    },
    (e: unknown) => {
      settled = true;
      failed = true;
      err = e;
    }
  );
  return (): T | undefined => {
    if (!settled) return undefined;
    // A flag, not `if (err)`: falsy rejection reasons (`0`, `''`, `undefined`) still throw.
    if (failed) throw err;
    return result;
  };
}

/** Sleep for `ms` milliseconds. */
export function waitTime(ms: number): Promise<void> {
  return promiseTimeout<undefined>(ms);
}

/** Poll `condition` every `interval` ms; resolves `true` once truthy, `false` on timeout. */
export async function waitFor(
  condition: boolean | (() => boolean | Promise<boolean>),
  interval = 50,
  timeout = 60000
): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await resolveValueOrGetter(condition)) return true;
    await promiseTimeout(interval);
  }
  return false;
}

function resolveValueOrGetter<T>(v: T | (() => T)): T {
  return typeof v === 'function' ? (v as () => T)() : v;
}

/**
 * Call `fn` until it succeeds, at most `times` attempts (always at least one), waiting
 * `delay` ms between attempts. Rejects with the last error, without a final wait.
 */
export async function retry<T>(fn: () => T | Promise<T>, times = 3, delay = 0): Promise<T> {
  const attempts = times >= 1 ? Math.floor(times) : 1;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= attempts) throw e;
      if (delay > 0) await promiseTimeout(delay);
    }
  }
}

/** Classic trailing-edge debounce. */
export function debounceTrailing<T extends unknown[]>(
  fn: (...args: T) => void,
  wait: number
): (...args: T) => void {
  let timer: Timer | undefined;
  return (...args: T): void => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** Leading-edge debounce that also fires once more with the latest args after a burst. */
export function debounceImmediate<T extends unknown[]>(
  fn: (...args: T) => void,
  wait: number
): (...args: T) => void {
  let timer: Timer | undefined;
  return (...args: T): void => {
    if (!timer) {
      fn(...args);
      timer = setTimeout(() => {
        timer = undefined;
      }, wait);
    } else {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        fn(...args);
      }, wait);
    }
  };
}

/** Run promise getters in batches of 10 and collect all results in order. */
export async function executePromiseGetters<T>(
  getters: ReadonlyArray<T | (() => T | Promise<T>)>
): Promise<T[]> {
  const parts = splitArray(getters, 10);
  const results: T[] = [];
  for (const batch of parts) {
    const batchResults = await Promise.all(
      batch.map((g) => (isFunction(g) ? (g as () => T | Promise<T>)() : g))
    );
    results.push(...batchResults);
  }
  return results;
}

/**
 * Run `fn` repeatedly with `interval` ms pauses. Returns a stop function.
 *
 * If `fn` throws or rejects, the loop stops and the error surfaces as an unhandled
 * rejection; catch inside `fn` to keep polling through failures.
 */
export function continuous(fn: () => void | Promise<void>, interval: number): () => void {
  let stopped = false;
  const run = async (): Promise<void> => {
    while (!stopped) {
      await Promise.resolve(fn());
      await promiseTimeout(interval);
    }
  };
  void run();
  return () => {
    stopped = true;
  };
}
