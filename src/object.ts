/**
 * Object helpers (ported from helper-js); dotSet guards prototype pollution.
 *
 * @module helping-js/core/object
 */

import { isPlainObject, isString } from './types';

type AnyRecord = Record<PropertyKey, unknown>;

const PROTO_POLLUTION_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafePathSegment(key: string): boolean {
  return !PROTO_POLLUTION_KEYS.has(key);
}

/** Deep clone via JSON (drops functions/undefined, stringifies Dates). */
export function cloneObject<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export function objectMap<T extends object>(
  obj: T,
  fn: (value: T[keyof T], key: keyof T) => unknown
): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) {
    r[k] = fn((obj as AnyRecord)[k] as T[keyof T], k as keyof T);
  }
  return r;
}

/** Pick own `keys` from `obj`. */
export function objectOnly<T extends object>(obj: T, keys: readonly (keyof T)[]): Partial<T> {
  const r: Partial<T> = {};
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) r[k] = obj[k];
  }
  return r;
}

/** Copy of `obj` without `keys`. */
export function objectExcept<T extends object>(obj: T, keys: readonly (keyof T)[]): Partial<T> {
  const set = new Set<PropertyKey>(keys);
  const r: Partial<T> = {};
  for (const k of Object.keys(obj) as (keyof T)[]) {
    if (!set.has(k)) r[k] = obj[k];
  }
  return r;
}

/** Depth-first walk over nested plain objects. */
export function iterateAll(
  obj: unknown,
  fn: (value: unknown, key: string, path: string[]) => void,
  path: string[] = []
): void {
  if (!isPlainObject(obj)) return;
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    const p = path.concat(k);
    fn(v, k, p);
    if (isPlainObject(v)) iterateAll(v, fn, p);
  }
}

export function findAll(
  obj: unknown,
  fn: (value: unknown, key: string, path: string[]) => boolean
): Array<{ value: unknown; key: string; path: string[] }> {
  const r: Array<{ value: unknown; key: string; path: string[] }> = [];
  iterateAll(obj, (v, k, p) => {
    if (fn(v, k, p)) r.push({ value: v, key: k, path: p });
  });
  return r;
}

/** Read a nested value: `dotGet(obj, 'a.b.c')` or `dotGet(obj, ['a', 'b', 'c'])`. */
export function dotGet(obj: unknown, path: string | readonly string[]): unknown {
  if (!path) return obj;
  const parts = isString(path) ? path.split('.') : path;
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null) return undefined;
    cur = (cur as AnyRecord)[part];
  }
  return cur;
}

/**
 * Write a nested value, creating intermediate objects. Paths containing
 * `__proto__`, `constructor` or `prototype` are ignored (prototype-pollution guard).
 */
export function dotSet<T extends object>(
  obj: T,
  path: string | readonly string[],
  value: unknown
): T {
  if (!path) return obj;
  const parts = isString(path) ? path.split('.') : path;
  if (parts.length === 0) return obj;
  let cur = obj as AnyRecord;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i] as string;
    if (!isSafePathSegment(key)) return obj;
    if (cur[key] == null || !isPlainObject(cur[key])) cur[key] = {};
    cur = cur[key] as AnyRecord;
  }
  const last = parts[parts.length - 1] as string;
  if (!isSafePathSegment(last)) return obj;
  cur[last] = value;
  return obj;
}

/** Delete a nested value (same path syntax and pollution guard as {@link dotSet}). */
export function unset<T extends object>(obj: T, path: string | readonly string[]): T {
  const parts = isString(path) ? path.split('.') : path;
  if (parts.length === 0) return obj;
  let cur = obj as AnyRecord;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i] as string;
    if (!isSafePathSegment(key)) return obj;
    if (cur[key] == null) return obj;
    cur = cur[key] as AnyRecord;
  }
  const last = parts[parts.length - 1] as string;
  if (!isSafePathSegment(last)) return obj;
  // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- deleting a caller-chosen key is the point of `unset`
  delete cur[last];
  return obj;
}

export function assign<T extends object>(target: T, ...sources: Partial<T>[]): T {
  return Object.assign(target, ...sources);
}

export function objectAssign<T extends object>(target: T, ...sources: Partial<T>[]): T {
  return Object.assign(target, ...sources);
}

export function objectAssignField(
  field: string
): <T extends object>(target: T, source: Partial<T>) => T {
  return <T extends object>(target: T, source: Partial<T>): T => {
    if (source && Object.prototype.hasOwnProperty.call(source, field)) {
      (target as AnyRecord)[field] = (source as AnyRecord)[field];
    }
    return target;
  };
}

/** Shallow copy without `undefined`-valued keys. */
export function withoutUndefined<T extends object>(obj: T): Partial<T> {
  const r: Partial<T> = {};
  for (const k of Object.keys(obj) as (keyof T)[]) {
    if (obj[k] !== undefined) r[k] = obj[k];
  }
  return r;
}

export function objectDefineProxyProperty(
  obj: object,
  name: string | symbol,
  descriptor: PropertyDescriptor
): object {
  Object.defineProperty(obj, name, descriptor);
  return obj;
}

/** Index an array of objects by `keyField`. */
export function mapObjects<T extends object>(
  arr: readonly T[],
  keyField: keyof T
): Record<string, T> {
  const r: Record<string, T> = {};
  for (const item of arr) {
    (r as Record<PropertyKey, T>)[item[keyField] as PropertyKey] = item;
  }
  return r;
}

/** Group rows by `keyFn(row)`. */
export function joinRows<T>(rows: readonly T[], keyFn: (row: T) => string): Record<string, T[]> {
  const r: Record<string, T[]> = {};
  for (const row of rows) {
    const k = keyFn(row);
    if (!r[k]) r[k] = [];
    r[k].push(row);
  }
  return r;
}
