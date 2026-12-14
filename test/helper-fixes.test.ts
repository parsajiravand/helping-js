/**
 * Regression tests for helper bugs fixed in 3.1.0. Each case failed (or hung) on 3.0.0.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { arrayDiff } from '../src/array';
import { camelCase, kebabCase, snakeCase, reverseString } from '../src/string';
import { pathJoin } from '../src/url';
import { dotSet, unset } from '../src/object';
import { promisePin } from '../src/async';
import { validate } from '../src/validate';
import { isEvent, isFile } from '../src/types';

/** Milliseconds taken by `fn`: the fastest of three runs, so one GC pause cannot fail a test. */
function timeIt(fn: () => unknown): number {
  let fastest = Infinity;
  for (let run = 0; run < 3; run++) {
    const start = performance.now();
    fn();
    fastest = Math.min(fastest, performance.now() - start);
  }
  return fastest;
}

describe('arrayDiff', () => {
  it('reports duplicates on the side that has them', () => {
    expect(arrayDiff([1, 1, 2], [1, 2, 2])).toEqual([[1], [2]]);
    expect(arrayDiff([1, 1, 1], [1])).toEqual([[1, 1], []]);
    expect(arrayDiff([1], [1, 1, 1])).toEqual([[], [1, 1]]);
  });

  it('keeps the plain set-difference results', () => {
    expect(arrayDiff([1, 2, 3], [2, 3, 4])).toEqual([[1], [4]]);
    expect(arrayDiff([], [1])).toEqual([[], [1]]);
    expect(arrayDiff([1], [])).toEqual([[1], []]);
  });

  it('does not require sorted input and keeps source order', () => {
    expect(arrayDiff(['b', 'a', 'c', 'a'], ['c', 'a'])).toEqual([['b', 'a'], []]);
    expect(arrayDiff([3, 1], [2, 1, 3, 0])).toEqual([[], [2, 0]]);
  });

  it('terminates on NaN, objects and mixed types (3.0.0 looped forever)', () => {
    expect(arrayDiff([NaN, 1], [NaN])).toEqual([[1], []]);
    const shared = { id: 1 };
    const other = { id: 1 };
    expect(arrayDiff([shared, other], [shared])).toEqual([[other], []]);
    expect(arrayDiff<unknown>(['a', undefined], [1])).toEqual([['a', undefined], [1]]);
  });
});

describe('case helpers', () => {
  it('camelCase treats -, _ and whitespace as separators', () => {
    expect(camelCase('foo-bar')).toBe('fooBar');
    expect(camelCase('foo_bar')).toBe('fooBar');
    expect(camelCase('foo-bar_baz qux')).toBe('fooBarBazQux');
    expect(camelCase('Hello World')).toBe('helloWorld');
    expect(camelCase('  leading and trailing  ')).toBe('leadingAndTrailing');
    expect(camelCase('--foo--bar--')).toBe('fooBar');
    expect(camelCase('fooBar')).toBe('fooBar');
    expect(camelCase("don't stop")).toBe("don'tStop");
  });

  it('kebabCase and snakeCase split acronyms', () => {
    expect(kebabCase('XMLHttpRequest')).toBe('xml-http-request');
    expect(kebabCase('parseHTMLString')).toBe('parse-html-string');
    expect(snakeCase('XMLHttpRequest')).toBe('xml_http_request');
    expect(snakeCase('parseHTMLString')).toBe('parse_html_string');
  });

  it('kebabCase collapses mixed separators', () => {
    expect(kebabCase('foo - bar')).toBe('foo-bar');
    expect(kebabCase(' Foo Bar_baz ')).toBe('foo-bar-baz');
    expect(kebabCase('__foo__')).toBe('foo');
    expect(kebabCase('already-kebab')).toBe('already-kebab');
  });

  it('kebabCase runs in linear time on long dash runs', () => {
    // 3.0.0 took ~760ms here: /-+$/ rescanned the run from every start position.
    const input = 'x' + '-'.repeat(50_000) + 'x';
    expect(timeIt(() => kebabCase(input))).toBeLessThan(100);
    expect(kebabCase(input)).toBe('x-x');
  });

  it('reverseString keeps astral characters intact', () => {
    expect(reverseString('ab😀')).toBe('😀ba');
  });
});

describe('pathJoin', () => {
  it('ignores falsy segments when deciding which one is last', () => {
    expect(pathJoin('a/', 'b/')).toBe('a/b/');
    expect(pathJoin('a/', 'b/', '')).toBe('a/b/');
    expect(pathJoin('a/', 'b/', null, undefined)).toBe('a/b/');
  });

  it('keeps the leading and trailing slash', () => {
    expect(pathJoin('/api/', '/users/', '42')).toBe('/api/users/42');
    expect(pathJoin('/', 'a')).toBe('/a');
    expect(pathJoin('a\\b', 'c')).toBe('a/b/c');
  });

  it('runs in linear time on long slash runs', () => {
    // 3.0.0 took ~800ms here (quadratic /\/+$/).
    const input = '/'.repeat(50_000) + 'x';
    expect(timeIt(() => pathJoin(input, 'y'))).toBeLessThan(100);
  });
});

describe('dotSet / unset', () => {
  it('writes into arrays instead of replacing them', () => {
    const o = { a: [1, 2] };
    dotSet(o, 'a.0', 9);
    expect(o.a).toEqual([9, 2]);
    expect(Array.isArray(o.a)).toBe(true);
    dotSet(o, 'a.1.x', 1);
    expect(o.a[1]).toEqual({ x: 1 });
  });

  it('writes into class instances and Maps', () => {
    class Point {
      x = 1;
    }
    const o = { p: new Point(), m: new Map<string, number>() };
    dotSet(o, 'p.y', 2);
    dotSet(o, 'm.flag', true);
    expect(o.p).toBeInstanceOf(Point);
    expect(o.p).toMatchObject({ x: 1, y: 2 });
    expect(o.m).toBeInstanceOf(Map);
  });

  it('still replaces primitives along the path', () => {
    const o: Record<string, unknown> = { a: 5, b: null };
    dotSet(o, 'a.x', 1);
    dotSet(o, 'b.y', 2);
    expect(o).toEqual({ a: { x: 1 }, b: { y: 2 } });
  });

  it('shadows inherited objects instead of mutating them', () => {
    const proto = { shared: { n: 1 } };
    const o = Object.create(proto) as { shared: Record<string, number> };
    dotSet(o, 'shared.n', 2);
    expect(proto.shared.n).toBe(1);
    expect(o.shared.n).toBe(2);

    dotSet({}, 'toString.polluted', true);
    expect((Object.prototype.toString as unknown as Record<string, unknown>).polluted).toBe(
      undefined
    );
  });

  it('unset never descends into inherited built-ins', () => {
    unset({}, 'toString.name');
    expect(Object.prototype.toString.name).toBe('toString');
  });

  it('unset tolerates primitives along the path', () => {
    const o = { s: 'abc', a: { b: 1, c: 2 } };
    expect(() => unset(o, 's.0')).not.toThrow();
    unset(o, 'a.b');
    expect(o.a).toEqual({ c: 2 });
  });
});

describe('promisePin', () => {
  it('throws falsy rejection reasons', async () => {
    const get = promisePin(Promise.reject(0));
    await new Promise((r) => setTimeout(r, 0));
    let caught: unknown = 'nothing thrown';
    try {
      get();
    } catch (e) {
      caught = e;
    }
    expect(caught).toBe(0);
  });

  it('returns the value once resolved', async () => {
    const get = promisePin(Promise.resolve('done'));
    expect(get()).toBeUndefined();
    await new Promise((r) => setTimeout(r, 0));
    expect(get()).toBe('done');
  });
});

describe('validate', () => {
  it('gives the same answer for every field with a global regex', () => {
    const rx = /^a/g;
    expect(validate({ x: 'a', y: 'a', z: 'a' }, { x: rx, y: rx, z: rx })).toEqual({
      valid: true,
      errors: {},
    });
  });

  it('treats null / undefined data as empty', () => {
    expect(validate(null, { name: (v) => v !== undefined })).toEqual({
      valid: false,
      errors: { name: false },
    });
    expect(validate(undefined, {}).valid).toBe(true);
  });

  it('accepts interface-typed data', () => {
    interface Signup {
      email: string;
    }
    const form: Signup = { email: 'a@b.co' };
    expect(validate(form, { email: /@/ }).valid).toBe(true);
  });
});

describe('isEvent / isFile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('isEvent returns false when the runtime has no Event global', () => {
    expect(isEvent(new Event('x'))).toBe(true);
    vi.stubGlobal('Event', undefined);
    expect(isEvent({})).toBe(false);
  });

  it.runIf(typeof File === 'function')('isFile recognises the global File (Node.js 20+)', () => {
    expect(isFile(new File(['x'], 'a.txt'))).toBe(true);
    expect(isFile(new Blob(['x']))).toBe(false);
    expect(isFile({})).toBe(false);
  });
});
