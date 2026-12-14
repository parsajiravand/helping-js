/**
 * String case and random helpers (ported from helper-js).
 *
 * @module helping-js/core/string
 */

import { randInt } from './number';

export function studlyCase(str: unknown): string {
  const s = String(str);
  return s && (s[0] as string).toUpperCase() + s.slice(1);
}

/**
 * Split `fooBar` and acronym boundaries (`XMLHttp` -> `XML-Http`) with `sep`.
 * Each pattern consumes at most three characters, so both stay linear.
 */
function splitWords(str: string, sep: string): string {
  return str.replace(/([a-z])([A-Z])/g, `$1${sep}$2`).replace(/([A-Z])([A-Z][a-z])/g, `$1${sep}$2`);
}

/** `kebabCase('XMLHttpRequest')` -> `'xml-http-request'`; `'Foo Bar_baz'` -> `'foo-bar-baz'`. */
export function kebabCase(str: unknown): string {
  return splitWords(String(str), '-')
    .replace(/[\s_-]+/g, '-')
    .toLowerCase()
    .replace(/^-|-$/g, '');
}

/** `snakeCase('XMLHttpRequest')` -> `'xml_http_request'`; `'foo-bar baz'` -> `'foo_bar_baz'`. */
export function snakeCase(str: unknown): string {
  return splitWords(String(str), '_')
    .replace(/[\s_-]+/g, '_')
    .toLowerCase()
    .replace(/^_|_$/g, '');
}

/**
 * `camelCase('foo-bar_baz qux')` -> `'fooBarBazQux'`. Whitespace, `-` and `_` separate
 * words and are removed; existing capitals are kept and the first letter is lowercased.
 */
export function camelCase(str: unknown): string {
  return String(str)
    .replace(/[\s_-]+(.)?/g, (_separator, next?: string) => (next ? next.toUpperCase() : ''))
    .replace(/^[A-Z]/, (first) => first.toLowerCase());
}

export function camelToWords(str: unknown): string {
  return String(str)
    .replace(/([A-Z])/g, ' $1')
    .trim();
}

/**
 * Capitalise the first letter of every word and lowercase the rest:
 * `titleCase('élan VITAL')` -> `'Élan Vital'`. Words start at any Unicode letter or digit.
 */
export function titleCase(str: unknown): string {
  return String(str).replace(
    /[\p{L}\p{N}_]\S*/gu,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
}

const RAND_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/** Random alphanumeric string. Not cryptographically secure. */
export function randString(length: number): string {
  let r = '';
  const max = RAND_CHARS.length - 1;
  for (let i = 0; i < length; i += 1) {
    r += RAND_CHARS[randInt(0, max)];
  }
  return r;
}

/** Reverse by code point, so emoji and other astral characters stay intact. */
export function reverseString(str: unknown): string {
  return Array.from(String(str)).reverse().join('');
}
