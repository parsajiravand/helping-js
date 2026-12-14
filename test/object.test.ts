import { describe, expect, it, vi } from 'vitest';
import {
  assign,
  cloneObject,
  dotGet,
  dotSet,
  findAll,
  iterateAll,
  joinRows,
  mapObjects,
  objectAssign,
  objectAssignField,
  objectDefineProxyProperty,
  objectExcept,
  objectMap,
  objectOnly,
  unset,
  withoutUndefined,
} from '../src/object';

describe('cloneObject', () => {
  it('deep-clones JSON data', () => {
    const src = { a: 1, nested: { list: [1, { b: 2 }] }, s: 'x', n: null, t: true };
    const copy = cloneObject(src);
    expect(copy).toEqual(src);
    expect(copy).not.toBe(src);
    expect(copy.nested).not.toBe(src.nested);
    expect(copy.nested.list[1]).not.toBe(src.nested.list[1]);

    copy.nested.list.push(3);
    expect(src.nested.list).toHaveLength(2);
  });

  it('follows JSON rules: drops functions and undefined, turns Dates into strings', () => {
    const copy = cloneObject({
      date: new Date(Date.UTC(2020, 0, 1)),
      missing: undefined,
      fn: () => 1,
      zero: 0,
    });
    expect(copy).toEqual({ date: '2020-01-01T00:00:00.000Z', zero: 0 });
    expect(Object.keys(copy)).toEqual(['date', 'zero']);
  });

  it('clones arrays and primitives', () => {
    const arr = [{ a: 1 }];
    const copy = cloneObject(arr);
    expect(copy).toEqual(arr);
    expect(copy[0]).not.toBe(arr[0]);
    expect(cloneObject('text')).toBe('text');
    expect(cloneObject(null)).toBeNull();
  });
});

describe('objectMap', () => {
  it('maps every own enumerable value and keeps the keys', () => {
    const src = { a: 1, b: 2 };
    const seen: Array<[unknown, unknown]> = [];
    const result = objectMap(src, (value, key) => {
      seen.push([key, value]);
      return value * 10;
    });
    expect(result).toEqual({ a: 10, b: 20 });
    expect(seen).toEqual([
      ['a', 1],
      ['b', 2],
    ]);
    expect(src).toEqual({ a: 1, b: 2 });
  });

  it('ignores inherited properties', () => {
    const src = Object.create({ inherited: 1 }) as Record<string, number>;
    src.own = 2;
    expect(objectMap(src, (v) => v)).toEqual({ own: 2 });
  });

  it('returns a new {} for an empty object', () => {
    const src = {};
    const result = objectMap(src, (v) => v);
    expect(result).toEqual({});
    expect(result).not.toBe(src);
  });
});

describe('objectOnly', () => {
  it('picks the requested keys', () => {
    expect(objectOnly({ id: 1, name: 'n', email: 'e' }, ['id', 'email'])).toEqual({
      id: 1,
      email: 'e',
    });
  });

  it('skips keys that are missing or inherited', () => {
    const src = Object.create({ inherited: 1 }) as {
      own?: number;
      inherited?: number;
      missing?: number;
    };
    src.own = 2;
    const result = objectOnly(src, ['own', 'inherited', 'missing']);
    expect(Object.keys(result)).toEqual(['own']);
    expect(result).toEqual({ own: 2 });
  });

  it('keeps own keys whose value is undefined', () => {
    const result = objectOnly({ a: undefined, b: 1 }, ['a']);
    expect(Object.keys(result)).toEqual(['a']);
  });

  it('returns {} for no keys', () => {
    expect(objectOnly({ a: 1 }, [])).toEqual({});
  });
});

describe('objectExcept', () => {
  it('omits the given keys and leaves the input alone', () => {
    const src = { id: 1, password: 'secret', name: 'n' };
    expect(objectExcept(src, ['password'])).toEqual({ id: 1, name: 'n' });
    expect(src).toEqual({ id: 1, password: 'secret', name: 'n' });
  });

  it('returns a shallow copy for no keys', () => {
    const src = { nested: { deep: 1 } };
    const result = objectExcept(src, []);
    expect(result).toEqual(src);
    expect(result).not.toBe(src);
    expect(result.nested).toBe(src.nested);
  });

  it('ignores keys the object does not have', () => {
    const src: { a: number; b?: number } = { a: 1 };
    expect(objectExcept(src, ['b'])).toEqual({ a: 1 });
  });
});

describe('iterateAll', () => {
  it('visits nested plain objects depth-first with value, key and path', () => {
    const visits: Array<[string, string, unknown]> = [];
    iterateAll({ a: 1, b: { c: 2, d: { e: 3 } }, f: 4 }, (value, key, path) => {
      visits.push([key, path.join('.'), value]);
    });
    expect(visits).toEqual([
      ['a', 'a', 1],
      ['b', 'b', { c: 2, d: { e: 3 } }],
      ['c', 'b.c', 2],
      ['d', 'b.d', { e: 3 }],
      ['e', 'b.d.e', 3],
      ['f', 'f', 4],
    ]);
  });

  it('does not descend into arrays, Dates or Maps', () => {
    const paths: string[] = [];
    iterateAll(
      { list: [{ x: 1 }], date: new Date(0), map: new Map([['k', 1]]) },
      (_v, _k, path) => {
        paths.push(path.join('.'));
      }
    );
    expect(paths).toEqual(['list', 'date', 'map']);
  });

  it('does nothing unless given a plain object', () => {
    const fn = vi.fn();
    iterateAll([{ a: 1 }], fn);
    iterateAll(null, fn);
    iterateAll('text', fn);
    iterateAll({}, fn);
    expect(fn).not.toHaveBeenCalled();
  });

  it('prefixes paths with the given base path without changing it', () => {
    const base = ['root'];
    const paths: string[] = [];
    iterateAll({ a: { b: 1 } }, (_v, _k, path) => paths.push(path.join('.')), base);
    expect(paths).toEqual(['root.a', 'root.a.b']);
    expect(base).toEqual(['root']);
  });
});

describe('findAll', () => {
  it('collects every matching entry with its key and path', () => {
    const result = findAll(
      { a: 1, b: { c: 2, d: { e: 3 } } },
      (value) => typeof value === 'number' && value >= 2
    );
    expect(result).toEqual([
      { value: 2, key: 'c', path: ['b', 'c'] },
      { value: 3, key: 'e', path: ['b', 'd', 'e'] },
    ]);
  });

  it('can match on keys and paths', () => {
    const result = findAll({ id: 1, user: { id: 2, name: 'x' } }, (_v, key, path) => {
      return key === 'id' && path.length > 1;
    });
    expect(result).toEqual([{ value: 2, key: 'id', path: ['user', 'id'] }]);
  });

  it('returns [] when nothing matches or the input is not a plain object', () => {
    expect(findAll({ a: 1 }, () => false)).toEqual([]);
    expect(findAll([1, 2], () => true)).toEqual([]);
  });
});

describe('dotGet', () => {
  const data = { a: { b: { c: 42 } }, list: [{ id: 'x' }], zero: 0, nil: null };

  it('reads nested values with a dotted or array path', () => {
    expect(dotGet(data, 'a.b.c')).toBe(42);
    expect(dotGet(data, ['a', 'b', 'c'])).toBe(42);
    expect(dotGet(data, 'a.b')).toBe(data.a.b);
  });

  it('indexes into arrays', () => {
    expect(dotGet(data, 'list.0.id')).toBe('x');
    expect(dotGet(data, ['list', '0'])).toBe(data.list[0]);
  });

  it('returns falsy leaf values as they are', () => {
    expect(dotGet(data, 'zero')).toBe(0);
    expect(dotGet(data, 'nil')).toBeNull();
  });

  it('returns undefined for missing keys and through null or undefined', () => {
    expect(dotGet(data, 'missing')).toBeUndefined();
    expect(dotGet(data, 'a.x.c')).toBeUndefined();
    expect(dotGet(data, 'nil.deeper')).toBeUndefined();
    expect(dotGet(null, 'a')).toBeUndefined();
    expect(dotGet(undefined, 'a.b')).toBeUndefined();
  });

  it('returns the object itself for an empty path', () => {
    expect(dotGet(data, '')).toBe(data);
    expect(dotGet(data, [])).toBe(data);
  });
});

describe('dotSet', () => {
  it('creates missing intermediate objects and returns the same object', () => {
    const cfg: Record<string, unknown> = {};
    expect(dotSet(cfg, 'server.http.port', 3000)).toBe(cfg);
    expect(cfg).toEqual({ server: { http: { port: 3000 } } });
  });

  it('accepts an array path and keeps sibling keys', () => {
    const obj = { a: { keep: true } };
    dotSet(obj, ['a', 'added'], 1);
    expect(obj).toEqual({ a: { keep: true, added: 1 } });
  });

  it('overwrites an existing value', () => {
    const obj = { a: { b: 1 } };
    dotSet(obj, 'a.b', 2);
    dotSet(obj, 'a', { replaced: true });
    expect(obj).toEqual({ a: { replaced: true } });
  });

  it('is a no-op for an empty path', () => {
    const obj = { a: 1 };
    expect(dotSet(obj, '', 2)).toBe(obj);
    dotSet(obj, [], 2);
    expect(obj).toEqual({ a: 1 });
  });

  it('refuses paths that start with constructor or prototype', () => {
    const obj: Record<string, unknown> = {};
    dotSet(obj, 'constructor.prototype.polluted', true);
    dotSet(obj, ['prototype', 'polluted'], true);
    dotSet(obj, 'constructor', 'replaced');
    expect(obj).toEqual({});
    expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'polluted')).toBe(false);
  });

  it('leaves the object untouched when an unsafe segment comes later in the path', () => {
    // 3.0.0 created `a.b` before it reached `__proto__` and gave up.
    const obj: Record<string, unknown> = {};
    dotSet(obj, 'a.b.__proto__.polluted', true);
    dotSet(obj, ['x', 'constructor', 'y'], 1);
    expect(obj).toEqual({});
  });
});

describe('unset', () => {
  it('deletes a nested key and returns the same object', () => {
    const obj = { a: { b: 1, c: 2 } };
    expect(unset(obj, 'a.b')).toBe(obj);
    expect(obj).toEqual({ a: { c: 2 } });
    expect('b' in obj.a).toBe(false);
  });

  it('accepts an array path and deletes top-level keys', () => {
    const obj: Record<string, unknown> = { a: { b: 1 }, top: true };
    unset(obj, ['a', 'b']);
    unset(obj, 'top');
    expect(obj).toEqual({ a: {} });
  });

  it('deletes array items without shifting the rest', () => {
    const obj = { list: [1, 2, 3] };
    unset(obj, 'list.1');
    expect(obj.list).toHaveLength(3);
    expect(1 in obj.list).toBe(false);
  });

  it('is a no-op when part of the path is missing', () => {
    const obj = { a: { b: 1 } };
    unset(obj, 'x.y.z');
    unset(obj, 'a.missing');
    unset(obj, []);
    expect(obj).toEqual({ a: { b: 1 } });
  });

  it('refuses __proto__, constructor and prototype segments', () => {
    const obj = { a: 1 };
    unset(obj, '__proto__.hasOwnProperty');
    unset(obj, 'constructor.prototype.toString');
    expect(typeof Object.prototype.hasOwnProperty).toBe('function');
    expect(typeof Object.prototype.toString).toBe('function');
    expect(obj).toEqual({ a: 1 });
  });

  it('refuses an unsafe last segment, even for an own key', () => {
    const data = { meta: { constructor: 'kept', other: 1 } };
    unset(data, 'meta.constructor');
    expect(data.meta).toEqual({ constructor: 'kept', other: 1 });
  });
});

describe('assign / objectAssign', () => {
  it('assign copies sources onto the target, later sources winning', () => {
    const target = { a: 1, b: 1, c: 1 };
    expect(assign(target, { b: 2 }, { b: 3, c: 3 })).toBe(target);
    expect(target).toEqual({ a: 1, b: 3, c: 3 });
  });

  it('objectAssign merges defaults with overrides', () => {
    const defaults = { limit: 10, page: 1 };
    const opts = objectAssign(defaults, { page: 3 });
    expect(opts).toBe(defaults);
    expect(opts).toEqual({ limit: 10, page: 3 });
  });

  it('copies shallowly and returns the target for no sources', () => {
    const inner = { x: 1 };
    const target: { inner?: { x: number } } = {};
    assign(target, { inner });
    expect(target.inner).toBe(inner);
    expect(objectAssign(target)).toBe(target);
  });
});

describe('objectAssignField', () => {
  it('returns a function that copies one own field from source to target', () => {
    const copyName = objectAssignField('name');
    const target: { name?: string; age?: number } = { age: 1 };
    expect(copyName(target, { name: 'n', age: 99 })).toBe(target);
    expect(target).toEqual({ age: 1, name: 'n' });
  });

  it('leaves the target alone when the source lacks the field', () => {
    const target = { x: 1 };
    objectAssignField('x')(target, {});
    objectAssignField('x')(target, Object.create({ x: 2 }) as Partial<typeof target>);
    objectAssignField('x')(target, null as unknown as Partial<typeof target>);
    expect(target).toEqual({ x: 1 });
  });
});

describe('withoutUndefined', () => {
  it('drops undefined values and keeps every other falsy value', () => {
    const src = { a: undefined, b: null, c: 0, d: '', e: false, f: 'x' };
    const result = withoutUndefined(src);
    expect(Object.keys(result)).toEqual(['b', 'c', 'd', 'e', 'f']);
    expect(result).toEqual({ b: null, c: 0, d: '', e: false, f: 'x' });
    expect('a' in src).toBe(true);
  });

  it('is shallow', () => {
    const nested = { x: undefined };
    const result = withoutUndefined({ nested });
    expect(result.nested).toBe(nested);
    expect('x' in nested).toBe(true);
  });
});

describe('objectDefineProxyProperty', () => {
  it('defines the property from the descriptor and returns the object', () => {
    const source = { value: 1 };
    const obj = {};
    const result = objectDefineProxyProperty(obj, 'proxied', {
      get: () => source.value,
      set: (v: number) => {
        source.value = v;
      },
      enumerable: true,
      configurable: true,
    });
    expect(result).toBe(obj);
    const view = obj as { proxied: number };
    expect(view.proxied).toBe(1);
    view.proxied = 5;
    expect(source.value).toBe(5);
    expect(Object.keys(obj)).toEqual(['proxied']);
  });

  it('supports symbol keys and non-enumerable values', () => {
    const key = Symbol('hidden');
    const obj = objectDefineProxyProperty({}, key, { value: 42 });
    expect((obj as Record<symbol, unknown>)[key]).toBe(42);
    expect(Object.keys(obj)).toEqual([]);
  });
});

describe('mapObjects', () => {
  it('indexes rows by the key field', () => {
    const rows = [
      { id: 1, name: 'a' },
      { id: 2, name: 'b' },
    ];
    const byId = mapObjects(rows, 'id');
    expect(Object.keys(byId)).toEqual(['1', '2']);
    expect(byId['1']).toBe(rows[0]);
    expect(byId['2']).toBe(rows[1]);
  });

  it('lets later rows win on duplicate keys', () => {
    const rows = [
      { code: 'x', v: 1 },
      { code: 'x', v: 2 },
    ];
    expect(mapObjects(rows, 'code')).toEqual({ x: rows[1] });
  });

  it('returns {} for no rows', () => {
    expect(mapObjects<{ id: number }>([], 'id')).toEqual({});
  });
});

describe('joinRows', () => {
  it('groups rows by key, keeping their order within each group', () => {
    const rows = [
      { type: 'a', n: 1 },
      { type: 'b', n: 2 },
      { type: 'a', n: 3 },
    ];
    const groups = joinRows(rows, (row) => row.type);
    expect(Object.keys(groups)).toEqual(['a', 'b']);
    expect(groups.a).toEqual([rows[0], rows[2]]);
    expect(groups.b[0]).toBe(rows[1]);
  });

  it('returns {} for no rows', () => {
    expect(joinRows([], () => 'k')).toEqual({});
  });

  it('groups under keys that are also Object.prototype names', () => {
    // 3.0.0 found the inherited `constructor` / `__proto__` and threw on `.push`.
    const rows = ['constructor', 'toString', '__proto__', 'constructor'];
    const groups = joinRows(rows, (row) => row);
    expect(Object.keys(groups)).toEqual(['constructor', 'toString', '__proto__']);
    expect(groups.constructor).toEqual(['constructor', 'constructor']);
    expect(Object.getOwnPropertyDescriptor(groups, '__proto__')?.value).toEqual(['__proto__']);
    expect(Object.getPrototypeOf(groups)).toBe(Object.prototype);
  });
});

describe('own __proto__ keys (e.g. from JSON.parse)', () => {
  // `JSON.parse` creates `__proto__` as an ordinary own key. Copying it with `r[k] = v`
  // replaced the result's prototype instead, so the key vanished and the result
  // inherited whatever the input put there.
  const input = (): Record<string, unknown> =>
    JSON.parse('{"__proto__": {"injected": true}, "a": 1}') as Record<string, unknown>;

  function expectOwnProto(result: object, value: unknown): void {
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(Object.getOwnPropertyDescriptor(result, '__proto__')?.value).toEqual(value);
    expect((result as Record<string, unknown>).injected).toBeUndefined();
  }

  it('objectMap, objectOnly, objectExcept and withoutUndefined copy it as data', () => {
    expectOwnProto(
      objectMap(input(), (v) => v),
      { injected: true }
    );
    expectOwnProto(objectOnly(input(), ['__proto__', 'a']), { injected: true });
    expectOwnProto(objectExcept(input(), ['a']), { injected: true });
    expectOwnProto(withoutUndefined(input()), { injected: true });
  });

  it('mapObjects indexes a row whose key is "__proto__"', () => {
    const row = { id: '__proto__', injected: true };
    const index = mapObjects([row], 'id');
    expectOwnProto(index, row);
    expect(Object.keys(index)).toEqual(['__proto__']);
  });
});
