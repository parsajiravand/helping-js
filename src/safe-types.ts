/**
 * Browser globals that are safe to import anywhere: in non-browser runtimes they
 * fall back to empty objects / inert placeholder classes instead of throwing.
 *
 * @module helping-js/core/safe-types
 */

import { HAS_WINDOW_SUPPORT, HAS_DOCUMENT_SUPPORT, HAS_NAVIGATOR_SUPPORT } from './support';

export const WINDOW: Window | Record<string, never> = HAS_WINDOW_SUPPORT ? window : {};
export const DOCUMENT: Document | Record<string, never> = HAS_DOCUMENT_SUPPORT ? document : {};
export const NAVIGATOR: Navigator | Record<string, never> = HAS_NAVIGATOR_SUPPORT ? navigator : {};
export const USER_AGENT: string = (NAVIGATOR.userAgent || '').toLowerCase();

/* istanbul ignore next */
export const Element: typeof globalThis.Element | (new () => object) = HAS_WINDOW_SUPPORT
  ? window.Element
  : class Element extends Object {};

/* istanbul ignore next */
export const HTMLElement: typeof globalThis.HTMLElement | (new () => object) = HAS_WINDOW_SUPPORT
  ? window.HTMLElement
  : class HTMLElement extends Element {};

/* istanbul ignore next */
export const SVGElement: typeof globalThis.SVGElement | (new () => object) = HAS_WINDOW_SUPPORT
  ? window.SVGElement
  : class SVGElement extends Element {};

/**
 * The global `File` class: browsers, Deno, Bun and Node.js 20+ all provide one.
 * Older runtimes get an inert placeholder that nothing is an instance of.
 */
/* istanbul ignore next */
export const File: typeof globalThis.File | (new () => object) =
  typeof globalThis !== 'undefined' && typeof globalThis.File === 'function'
    ? globalThis.File
    : HAS_WINDOW_SUPPORT
      ? window.File
      : class File extends Object {};
