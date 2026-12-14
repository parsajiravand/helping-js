/**
 * Number and numeric helpers (ported from helper-js with strPad fix).
 *
 * @module helping-js/core/number
 */

/** Random integer in the inclusive range `[min, max]`. */
export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random element of `arr` (`undefined` for an empty array). */
export function randChoice<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)] as T;
}

/** Clamp `value` into `[min, max]`. */
export function between(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function notLessThan(value: number, min: number): number {
  return Math.max(value, min);
}

export function notGreaterThan(value: number, max: number): number {
  return Math.min(value, max);
}

/**
 * Pad string to length with character (left). Returns the padded result.
 */
export function strPad(str: unknown, length: number, padChar = ' '): string {
  const s = String(str);
  const pad = String(padChar).charAt(0) || ' ';
  let r = s;
  while (r.length < length) {
    r = pad + r;
  }
  return r;
}
