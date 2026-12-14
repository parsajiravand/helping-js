import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  continuous,
  debounceImmediate,
  debounceTrailing,
  executePromiseGetters,
  promisePin,
  promiseTimeout,
  retry,
  waitFor,
  waitTime,
} from '../src/async';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

/** Let pending promise callbacks run without advancing the fake clock. */
async function flush(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

describe('promiseTimeout', () => {
  it('resolves with the value only after `ms`', async () => {
    const onResolve = vi.fn();
    void promiseTimeout(100, 'done').then(onResolve);
    await vi.advanceTimersByTimeAsync(99);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledWith('done');
  });

  it('resolves with undefined when no value is given', async () => {
    const p = promiseTimeout(10);
    await vi.advanceTimersByTimeAsync(10);
    await expect(p).resolves.toBeUndefined();
  });
});

describe('waitTime', () => {
  it('resolves with undefined after `ms`', async () => {
    const onResolve = vi.fn();
    void waitTime(50).then(onResolve);
    await vi.advanceTimersByTimeAsync(49);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledTimes(1);
    expect(onResolve).toHaveBeenCalledWith(undefined);
  });
});

describe('promisePin', () => {
  it('returns undefined while pending, then the resolved value on every call', async () => {
    let resolve: (value: string) => void = () => undefined;
    const pending = new Promise<string>((r) => {
      resolve = r;
    });
    const get = promisePin(pending);
    expect(get()).toBeUndefined();
    await flush();
    expect(get()).toBeUndefined();

    resolve('ready');
    await flush();
    expect(get()).toBe('ready');
    expect(get()).toBe('ready');
  });

  it('rethrows an Error rejection on every call', async () => {
    const err = new Error('nope');
    const get = promisePin(Promise.reject(err));
    await flush();
    expect(() => get()).toThrow(err);
    expect(() => get()).toThrow(err);
  });

  it('pins a resolved undefined as undefined without throwing', async () => {
    const get = promisePin(Promise.resolve(undefined));
    await flush();
    expect(get()).toBeUndefined();
  });
});

describe('waitFor', () => {
  it('resolves true right away when the condition already holds', async () => {
    const condition = vi.fn(() => true);
    await expect(waitFor(condition)).resolves.toBe(true);
    expect(condition).toHaveBeenCalledTimes(1);
  });

  it('accepts a plain boolean', async () => {
    await expect(waitFor(true)).resolves.toBe(true);
  });

  it('polls every `interval` ms until the condition becomes truthy', async () => {
    let ready = false;
    const condition = vi.fn(() => ready);
    const onDone = vi.fn();
    void waitFor(condition, 100, 10_000).then(onDone);
    await flush();
    expect(condition).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(condition).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(condition).toHaveBeenCalledTimes(3);

    ready = true;
    await vi.advanceTimersByTimeAsync(99);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(condition).toHaveBeenCalledTimes(4);
    expect(onDone).toHaveBeenCalledWith(true);
  });

  it('awaits async conditions', async () => {
    let calls = 0;
    const p = waitFor(async () => ++calls >= 3, 10, 1000);
    await vi.advanceTimersByTimeAsync(20);
    await expect(p).resolves.toBe(true);
    expect(calls).toBe(3);
  });

  it('resolves false once the timeout has passed', async () => {
    const condition = vi.fn(() => false);
    const onDone = vi.fn();
    void waitFor(condition, 50, 200).then(onDone);
    await vi.advanceTimersByTimeAsync(150);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(50);
    expect(onDone).toHaveBeenCalledWith(false);
  });

  it('defaults to a 50ms interval and a 60s timeout', async () => {
    const condition = vi.fn(() => false);
    const onDone = vi.fn();
    void waitFor(condition).then(onDone);
    await vi.advanceTimersByTimeAsync(50);
    expect(condition).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(59_000);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(onDone).toHaveBeenCalledWith(false);
  });

  it('rejects when the condition throws', async () => {
    await expect(
      waitFor(() => {
        throw new Error('broken condition');
      })
    ).rejects.toThrow('broken condition');
  });
});

describe('retry', () => {
  it('resolves with the first result without retrying', async () => {
    const fn = vi.fn(() => 'first try');
    await expect(retry(fn, 5)).resolves.toBe('first try');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries rejections until one succeeds', async () => {
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('first'))
      .mockResolvedValueOnce('ok');
    await expect(retry(fn)).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('retries synchronous throws too', async () => {
    let attempts = 0;
    const fn = (): number => {
      attempts++;
      if (attempts < 3) throw new Error(`fail ${attempts}`);
      return attempts;
    };
    await expect(retry(fn, 3)).resolves.toBe(3);
  });

  it('rejects with the last error after `times` attempts (3 by default)', async () => {
    let attempts = 0;
    const fn = vi.fn(async () => {
      attempts++;
      throw new Error(`attempt ${attempts}`);
    });
    await expect(retry(fn)).rejects.toThrow('attempt 3');
    expect(fn).toHaveBeenCalledTimes(3);

    fn.mockClear();
    attempts = 0;
    await expect(retry(fn, 5)).rejects.toThrow('attempt 5');
    expect(fn).toHaveBeenCalledTimes(5);
  });

  it('waits `delay` ms between attempts', async () => {
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('a'))
      .mockRejectedValueOnce(new Error('b'))
      .mockResolvedValue('ok');
    const onDone = vi.fn();
    void retry(fn, 3, 100).then(onDone);
    await flush();
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(99);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(fn).toHaveBeenCalledTimes(3);
    expect(onDone).toHaveBeenCalledWith('ok');
  });

  it('rejects right after the last attempt, without one more delay', async () => {
    // 3.0.0 also waited `delay` ms after the final failure before rejecting.
    const fn = vi.fn(async () => {
      throw new Error('down');
    });
    const onError = vi.fn();
    void retry(fn, 2, 100).catch(onError);
    await flush();
    await vi.advanceTimersByTimeAsync(100);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenCalledWith(new Error('down'));
  });

  it('makes one attempt when times is below 1', async () => {
    // 3.0.0 never called fn and rejected with `undefined`.
    const fn = vi.fn(() => 'ran');
    await expect(retry(fn, 0)).resolves.toBe('ran');
    await expect(retry(fn, -1)).resolves.toBe('ran');
    await expect(retry(fn, NaN)).resolves.toBe('ran');
    expect(fn).toHaveBeenCalledTimes(3);
    await expect(
      retry(() => {
        throw new Error('once');
      }, 0)
    ).rejects.toThrow('once');
  });
});

describe('debounceTrailing', () => {
  it('calls fn once, with the latest args, after `wait` ms without calls', () => {
    const fn = vi.fn();
    const debounced = debounceTrailing(fn, 100);
    debounced('a');
    vi.advanceTimersByTime(50);
    debounced('b');
    vi.advanceTimersByTime(50);
    debounced('c');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('c');
  });

  it('fires again for calls that come after a quiet period', () => {
    const fn = vi.fn();
    const debounced = debounceTrailing(fn, 100);
    debounced(1);
    vi.advanceTimersByTime(100);
    debounced(2);
    vi.advanceTimersByTime(100);
    expect(fn.mock.calls).toEqual([[1], [2]]);
  });

  it('forwards every argument', () => {
    const fn = vi.fn();
    const debounced = debounceTrailing(fn, 10);
    debounced('a', 2, true);
    vi.advanceTimersByTime(10);
    expect(fn).toHaveBeenCalledWith('a', 2, true);
  });
});

describe('debounceImmediate', () => {
  it('fires once, immediately, for a single call', () => {
    const fn = vi.fn();
    const debounced = debounceImmediate(fn, 100);
    debounced('only');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('only');
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('fires on the leading edge, then once with the latest args after a burst', () => {
    const fn = vi.fn();
    const debounced = debounceImmediate(fn, 100);
    debounced(1);
    debounced(2);
    vi.advanceTimersByTime(50);
    debounced(3);
    expect(fn.mock.calls).toEqual([[1]]);
    vi.advanceTimersByTime(99);
    expect(fn.mock.calls).toEqual([[1]]);
    vi.advanceTimersByTime(1);
    expect(fn.mock.calls).toEqual([[1], [3]]);
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('fires on the leading edge again after a quiet period', () => {
    const fn = vi.fn();
    const debounced = debounceImmediate(fn, 100);
    debounced('a');
    vi.advanceTimersByTime(100);
    debounced('b');
    expect(fn.mock.calls).toEqual([['a'], ['b']]);
  });
});

describe('executePromiseGetters', () => {
  it('resolves to the results in input order for values, sync and async getters', async () => {
    await expect(
      executePromiseGetters<number>([1, () => 2, () => Promise.resolve(3)])
    ).resolves.toEqual([1, 2, 3]);
  });

  it('keeps input order when later getters finish first', async () => {
    const p = executePromiseGetters([
      () => promiseTimeout(30, 'slow'),
      () => promiseTimeout(10, 'fast'),
    ]);
    await vi.advanceTimersByTimeAsync(30);
    await expect(p).resolves.toEqual(['slow', 'fast']);
  });

  it('starts the next batch of 10 only after the current batch has settled', async () => {
    const resolvers: Array<() => void> = [];
    const getters = Array.from({ length: 12 }, (_, i) =>
      vi.fn(
        () =>
          new Promise<number>((resolve) => {
            resolvers.push(() => resolve(i));
          })
      )
    );
    const started = (): number => getters.filter((g) => g.mock.calls.length > 0).length;

    const p = executePromiseGetters(getters);
    expect(started()).toBe(10);

    resolvers.slice(0, 9).forEach((r) => r());
    await flush();
    expect(started()).toBe(10);

    resolvers[9]();
    await flush();
    expect(started()).toBe(12);

    resolvers[10]();
    resolvers[11]();
    await expect(p).resolves.toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    getters.forEach((g) => expect(g).toHaveBeenCalledTimes(1));
  });

  it('resolves [] for no getters', async () => {
    await expect(executePromiseGetters([])).resolves.toEqual([]);
  });

  it('rejects when a getter rejects', async () => {
    await expect(
      executePromiseGetters([() => 1, () => Promise.reject(new Error('bad getter'))])
    ).rejects.toThrow('bad getter');
  });
});

describe('continuous', () => {
  it('calls fn immediately, then after every interval, until stopped', async () => {
    const fn = vi.fn();
    const stop = continuous(fn, 100);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(99);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(200);
    expect(fn).toHaveBeenCalledTimes(4);

    stop();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(fn).toHaveBeenCalledTimes(4);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('runs fn only once when stopped right away', async () => {
    const fn = vi.fn();
    const stop = continuous(fn, 10);
    stop();
    await vi.advanceTimersByTimeAsync(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('waits for an async fn to finish before starting the pause', async () => {
    let finishRun: () => void = () => undefined;
    const fn = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishRun = resolve;
        })
    );
    const stop = continuous(fn, 100);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(500);
    expect(fn).toHaveBeenCalledTimes(1);

    finishRun();
    await vi.advanceTimersByTimeAsync(99);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fn).toHaveBeenCalledTimes(2);

    stop();
    finishRun();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
