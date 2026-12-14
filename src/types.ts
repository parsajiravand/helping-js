/**
 * Runtime type guards. Each guard is a pure function that narrows `unknown`.
 *
 * @module helping-js/core/types
 */

import { RX_NUMBER } from './regex';
import { File as SafeFile } from './safe-types';

type UnknownFunction = (...args: unknown[]) => unknown;

// --- Convenience inspection utilities ---

/** `typeof value`. */
export const toType = (value: unknown): string => typeof value;

/** Internal class tag, e.g. `'Array'`, `'Date'`, `'RegExp'`. */
export const toRawType = (value: unknown): string =>
  Object.prototype.toString.call(value).slice(8, -1);

/** Lower-cased {@link toRawType}, e.g. `'array'`. */
export const toRawTypeLC = (value: unknown): string => toRawType(value).toLowerCase();

export const isUndefined = (value: unknown): value is undefined => value === undefined;

export const isNull = (value: unknown): value is null => value === null;

export const isEmptyString = (value: unknown): value is '' => value === '';

export const isUndefinedOrNull = (value: unknown): value is undefined | null =>
  isUndefined(value) || isNull(value);

export const isUndefinedOrNullOrEmpty = (value: unknown): boolean =>
  isUndefinedOrNull(value) || isEmptyString(value);

export const isFunction = (value: unknown): value is UnknownFunction =>
  toType(value) === 'function';

export const isBoolean = (value: unknown): value is boolean => toType(value) === 'boolean';

export const isString = (value: unknown): value is string => toType(value) === 'string';

/** `typeof value === 'number'` (note: `NaN` is a number). */
export const isNumber = (value: unknown): value is number => toType(value) === 'number';

/**
 * True when `String(value)` is an unsigned decimal such as `'42'`, `'3.14'` or `'.5'`.
 * Signs, exponents and surrounding whitespace are rejected.
 */
export const isNumeric = (value: unknown): boolean => RX_NUMBER.test(String(value));

export const isPrimitive = (value: unknown): value is boolean | string | number =>
  isBoolean(value) || isString(value) || isNumber(value);

export const isArray = (value: unknown): value is unknown[] => Array.isArray(value);

// Quick object check
// This is primarily used to tell Objects from primitive values
// when we know the value is a JSON-compliant type
// Note object could be a complex type like array, Date, etc.
export const isObject = (obj: unknown): obj is object => obj !== null && typeof obj === 'object';

// Strict object type check
// Only returns true for plain JavaScript objects
export const isPlainObject = (obj: unknown): obj is Record<string, unknown> =>
  Object.prototype.toString.call(obj) === '[object Object]';

export const isDate = (value: unknown): value is Date => value instanceof Date;

/** `false` (instead of a ReferenceError) in runtimes without a global `Event`. */
export const isEvent = (value: unknown): value is Event =>
  typeof Event !== 'undefined' && value instanceof Event;

export const isFile = (value: unknown): value is File => value instanceof SafeFile;

export const isRegExp = (value: unknown): value is RegExp => toRawType(value) === 'RegExp';

export const isPromise = (value: unknown): value is Promise<unknown> =>
  !isUndefinedOrNull(value) &&
  isFunction((value as { then?: unknown }).then) &&
  isFunction((value as { catch?: unknown }).catch);
