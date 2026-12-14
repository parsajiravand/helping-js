import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyFinally,
  bindContext,
  executeWithCount,
  joinFunctionsByNext,
  joinFunctionsByResult,
  mapObjectTree,
  resolveValueOrGetter,
  watchChange,
} from '../src/function';

describe('resolveValueOrGetter', () => {
  it('returns a non-function value unchanged', () => {
    const obj = { a: 1 };
    expect(resolveValueOrGetter(obj)).toBe(obj);
    expect(resolveValueOrGetter(0)).toBe(0);
    expect(resolveValueOrGetter('')).toBe('');
    expect(resolveValueOrGetter(null)).toBeNull();
    expect(resolveValueOrGetter(undefined)).toBeUndefined();
  });

  it('calls a getter with the extra arguments and returns its result', () => {
    const getter = vi.fn((a: unknown, b: unknown) => `${String(a)}-${String(b)}`);
    expect(resolveValueOrGetter(getter, 'x', 2)).toBe('x-2');
    expect(getter).toHaveBeenCalledTimes(1);
    expect(getter).toHaveBeenCalledWith('x', 2);
  });

  it('ignores extra arguments when given a plain value', () => {
    expect(resolveValueOrGetter(7, 'unused')).toBe(7);
  });
});

describe('executeWithCount', () => {
  it('runs fn at most `count` times, passing arguments and results through', () => {
    const fn = vi.fn((a: number, b: number) => a + b);
    const limited = executeWithCount(fn, 2);
    expect(limited(1, 2)).toBe(3);
    expect(limited(3, 4)).toBe(7);
    expect(limited(5, 6)).toBeUndefined();
    expect(limited(7, 8)).toBeUndefined();
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith(3, 4);
  });

  it('never runs fn when count is 0', () => {
    const fn = vi.fn(() => 'ran');
    const limited = executeWithCount(fn, 0);
    expect(limited()).toBeUndefined();
    expect(fn).not.toHaveBeenCalled();
  });

  it('keeps a separate counter for each wrapper', () => {
    const fn = vi.fn(() => 'ok');
    const first = executeWithCount(fn, 1);
    const second = executeWithCount(fn, 1);
    expect(first()).toBe('ok');
    expect(second()).toBe('ok');
    expect(first()).toBeUndefined();
    expect(second()).toBeUndefined();
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('watchChange', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads the value immediately and calls fn only when it changes', () => {
    let value = 'a';
    const getValue = vi.fn(() => value);
    const fn = vi.fn();
    const stop = watchChange(getValue, fn, 50);
    expect(getValue).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(150);
    expect(getValue).toHaveBeenCalledTimes(4);
    expect(fn).not.toHaveBeenCalled();

    value = 'b';
    vi.advanceTimersByTime(49);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith('b');

    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);

    value = 'c';
    vi.advanceTimersByTime(50);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith('c');
    stop();
  });

  it('compares by reference, so a new object with equal content counts as a change', () => {
    let current = { n: 1 };
    const fn = vi.fn();
    const stop = watchChange(() => current, fn, 10);
    current = { n: 1 };
    vi.advanceTimersByTime(10);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0][0]).toBe(current);
    stop();
  });

  it('does not report a value that stays NaN as a change', () => {
    // 3.0.0 compared with `!==`, and NaN !== NaN, so it fired on every tick.
    const fn = vi.fn();
    let value = NaN;
    const stop = watchChange(() => value, fn, 10);
    vi.advanceTimersByTime(50);
    expect(fn).not.toHaveBeenCalled();
    value = 1;
    vi.advanceTimersByTime(10);
    expect(fn).toHaveBeenCalledTimes(1);
    stop();
  });

  it('stops polling once the returned function is called', () => {
    let value = 0;
    const getValue = vi.fn(() => value);
    const fn = vi.fn();
    const stop = watchChange(getValue, fn, 10);
    expect(vi.getTimerCount()).toBe(1);
    stop();
    expect(vi.getTimerCount()).toBe(0);
    value = 1;
    vi.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();
    expect(getValue).toHaveBeenCalledTimes(1);
  });

  it('polls every 100ms by default', () => {
    let value = 0;
    const fn = vi.fn();
    const stop = watchChange(() => value, fn);
    value = 1;
    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledWith(1);
    stop();
  });
});

describe('bindContext', () => {
  it('binds `this` permanently and forwards arguments', () => {
    const counter = {
      count: 0,
      add(by: number): number {
        this.count += by;
        return this.count;
      },
    };
    const add = bindContext(counter.add, counter);
    expect(add(2)).toBe(2);
    expect(add(3)).toBe(5);
    expect(counter.count).toBe(5);

    const other = { count: 100, add };
    expect(other.add(1)).toBe(6);
    expect(other.count).toBe(100);
  });
});

describe('applyFinally', () => {
  it('resolves with the result of fn and runs onFinally after it', async () => {
    const order: string[] = [];
    const wrapped = applyFinally(
      async (a: number, b: number) => {
        order.push(`fn ${a},${b}`);
        return a + b;
      },
      () => {
        order.push('finally');
      }
    );
    await expect(wrapped(2, 3)).resolves.toBe(5);
    expect(order).toEqual(['fn 2,3', 'finally']);
  });

  it('runs onFinally when fn rejects and keeps the original error', async () => {
    const onFinally = vi.fn();
    const wrapped = applyFinally(async () => {
      throw new Error('boom');
    }, onFinally);
    await expect(wrapped()).rejects.toThrow('boom');
    expect(onFinally).toHaveBeenCalledTimes(1);
  });

  it('runs onFinally when fn throws synchronously', async () => {
    const onFinally = vi.fn();
    const throwsSync = (): Promise<unknown> => {
      throw new Error('sync');
    };
    await expect(applyFinally(throwsSync, onFinally)()).rejects.toThrow('sync');
    expect(onFinally).toHaveBeenCalledTimes(1);
  });

  it('waits for an async onFinally before settling', async () => {
    let finishCleanup: () => void = () => undefined;
    const cleanup = new Promise<void>((resolve) => {
      finishCleanup = resolve;
    });
    let settled = false;
    const done = applyFinally(
      async () => 'value',
      () => cleanup
    )().then((value) => {
      settled = true;
      return value;
    });

    for (let i = 0; i < 10; i++) await Promise.resolve();
    expect(settled).toBe(false);

    finishCleanup();
    await expect(done).resolves.toBe('value');
    expect(settled).toBe(true);
  });

  it('calls onFinally without arguments', async () => {
    const onFinally = vi.fn();
    await applyFinally(async (x: number) => x, onFinally)(1);
    expect(onFinally).toHaveBeenCalledWith();
  });

  it('accepts a non-function onFinally', async () => {
    await expect(applyFinally(async () => 1, 'not a function')()).resolves.toBe(1);
  });
});

describe('joinFunctionsByResult', () => {
  it('calls every function in order with the same arguments and returns the last result', () => {
    const calls: string[] = [];
    const joined = joinFunctionsByResult(
      (a: number, b: number) => {
        calls.push(`first ${a},${b}`);
        return 'first';
      },
      (a: number, b: number) => {
        calls.push(`second ${a},${b}`);
        return a * b;
      }
    );
    expect(joined(3, 4)).toBe(12);
    expect(calls).toEqual(['first 3,4', 'second 3,4']);
  });

  it('returns undefined when given no functions', () => {
    expect(joinFunctionsByResult()()).toBeUndefined();
  });
});

describe('joinFunctionsByNext', () => {
  it('pipes each result into the next function, left to right', () => {
    const pipeline = joinFunctionsByNext(
      (x) => (x as number) + 1,
      (x) => (x as number) * 10,
      (x) => `result: ${String(x)}`
    );
    expect(pipeline(2)).toBe('result: 30');
  });

  it('returns the initial value when given no functions', () => {
    const initial = { a: 1 };
    expect(joinFunctionsByNext()(initial)).toBe(initial);
  });
});

describe('mapObjectTree', () => {
  it('maps values at every depth into a new tree and leaves the input untouched', () => {
    const input = { name: ' Ann ', profile: { email: ' a@b.co ', age: 30 } };
    const out = mapObjectTree(input, (v) => (typeof v === 'string' ? v.trim() : v)) as typeof input;
    expect(out).toEqual({ name: 'Ann', profile: { email: 'a@b.co', age: 30 } });
    expect(input).toEqual({ name: ' Ann ', profile: { email: ' a@b.co ', age: 30 } });
    expect(out).not.toBe(input);
    expect(out.profile).not.toBe(input.profile);
  });

  it('passes each value with its key and the object that holds it', () => {
    const input = { a: { b: 1 }, c: 'x' };
    const calls: Array<[unknown, string, unknown]> = [];
    mapObjectTree(input, (value, key, parent) => {
      calls.push([value, key, parent]);
      return value;
    });
    expect(calls).toHaveLength(3);
    expect(calls).toContainEqual([input.a, 'a', input]);
    expect(calls).toContainEqual([1, 'b', input.a]);
    expect(calls).toContainEqual(['x', 'c', input]);
  });

  it('maps objects inside arrays and keeps arrays as arrays', () => {
    const input = { users: [{ email: ' x@y.z ' }, { email: ' q@r.s ' }] };
    const out = mapObjectTree(input, (v, k) =>
      k === 'email' ? String(v).trim() : v
    ) as typeof input;
    expect(out).toEqual({ users: [{ email: 'x@y.z' }, { email: 'q@r.s' }] });
    expect(Array.isArray(out.users)).toBe(true);
    expect(out.users).not.toBe(input.users);
  });

  it('accepts a top-level array', () => {
    const out = mapObjectTree([{ n: 1 }, { n: 2 }], (v) => (typeof v === 'number' ? v * 10 : v));
    expect(out).toEqual([{ n: 10 }, { n: 20 }]);
  });

  it('returns a new empty object for {}', () => {
    const input = {};
    const out = mapObjectTree(input, (v) => v);
    expect(out).toEqual({});
    expect(out).not.toBe(input);
  });

  it('returns primitives and null as they are without calling the mapper', () => {
    const mapper = vi.fn((v: unknown) => v);
    expect(mapObjectTree(5, mapper)).toBe(5);
    expect(mapObjectTree('s', mapper)).toBe('s');
    expect(mapObjectTree(null, mapper)).toBeNull();
    expect(mapObjectTree(undefined, mapper)).toBeUndefined();
    expect(mapper).not.toHaveBeenCalled();
  });

  it('hands Dates, Maps and class instances to the mapper as they are', () => {
    // 3.0.0 walked every object and rebuilt these as empty plain objects.
    class Point {
      x: number;
      constructor(x: number) {
        this.x = x;
      }
    }
    const input = { when: new Date(0), tags: new Map([['a', 1]]), at: new Point(1) };
    const seen: unknown[] = [];
    const out = mapObjectTree(input, (v) => {
      seen.push(v);
      return v;
    }) as typeof input;
    expect(out.when).toBe(input.when);
    expect(out.tags).toBe(input.tags);
    expect(out.at).toBe(input.at);
    expect(seen).toEqual([input.when, input.tags, input.at]);
    expect(mapObjectTree(input.when, () => 'mapped')).toBe(input.when);
  });

  it('does not walk what the mapper returns, so wrapping values terminates', () => {
    // 3.0.0 walked the mapper's output: wrapping a value in an object recursed forever.
    expect(mapObjectTree({ a: 1, b: { c: 2 } }, (v) => ({ wrapped: v }))).toEqual({
      a: { wrapped: 1 },
      b: { wrapped: { c: { wrapped: 2 } } },
    });
  });

  it('maps children before their parent, which receives the mapped copy', () => {
    const order: string[] = [];
    const out = mapObjectTree({ outer: { inner: 1 } }, (v, k) => {
      order.push(k);
      return typeof v === 'number' ? v + 1 : { ...(v as object), seen: true };
    });
    expect(order).toEqual(['inner', 'outer']);
    expect(out).toEqual({ outer: { inner: 2, seen: true } });
  });

  it('keeps an own __proto__ key as data', () => {
    const input = JSON.parse('{"__proto__": {"injected": true}}') as object;
    const out = mapObjectTree(input, (v) => v) as Record<string, unknown>;
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    expect(Object.keys(out)).toEqual(['__proto__']);
    expect(out.injected).toBeUndefined();
  });
});
