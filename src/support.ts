/**
 * Environment feature flags, computed once at import time. Safe to evaluate in
 * Node.js, Deno, Bun, web workers and browsers.
 *
 * @module helping-js/core/support
 */

export const HAS_WINDOW_SUPPORT: boolean = typeof window !== 'undefined';
export const HAS_DOCUMENT_SUPPORT: boolean = typeof document !== 'undefined';
export const HAS_NAVIGATOR_SUPPORT: boolean = typeof navigator !== 'undefined';
export const HAS_PROMISE_SUPPORT: boolean = typeof Promise !== 'undefined';

// Loosely typed view of the global object for probing vendor-prefixed globals.
const GLOBAL_PROPS: Record<string, unknown> =
  typeof globalThis !== 'undefined' ? (globalThis as unknown as Record<string, unknown>) : {};

/* istanbul ignore next: JSDOM always returns false */
export const HAS_MUTATION_OBSERVER_SUPPORT: boolean =
  typeof MutationObserver !== 'undefined' ||
  typeof GLOBAL_PROPS.WebKitMutationObserver !== 'undefined' ||
  typeof GLOBAL_PROPS.MozMutationObserver !== 'undefined';

export const IS_BROWSER: boolean =
  HAS_WINDOW_SUPPORT && HAS_DOCUMENT_SUPPORT && HAS_NAVIGATOR_SUPPORT;

export const WINDOW: Window | Record<string, never> = HAS_WINDOW_SUPPORT ? window : {};
export const DOCUMENT: Document | Record<string, never> = HAS_DOCUMENT_SUPPORT ? document : {};
export const NAVIGATOR: Navigator | Record<string, never> = HAS_NAVIGATOR_SUPPORT ? navigator : {};
export const USER_AGENT: string = (NAVIGATOR.userAgent || '').toLowerCase();

export const IS_JSDOM: boolean = USER_AGENT.indexOf('jsdom') > 0;
export const IS_IE: boolean = /msie|trident/.test(USER_AGENT);

export const HAS_TOUCH_SUPPORT: boolean =
  IS_BROWSER && ('ontouchstart' in DOCUMENT.documentElement || NAVIGATOR.maxTouchPoints > 0);

// Loosely typed view of `window` for probing optional / vendor-specific globals.
const WINDOW_PROPS = WINDOW as unknown as Record<string, unknown>;

export const HAS_POINTER_EVENT_SUPPORT: boolean =
  IS_BROWSER && Boolean(WINDOW_PROPS.PointerEvent || WINDOW_PROPS.MSPointerEvent);

/* istanbul ignore next: JSDOM only checks for 'IntersectionObserver' */
export const HAS_INTERACTION_OBSERVER_SUPPORT: boolean =
  IS_BROWSER &&
  'IntersectionObserver' in WINDOW &&
  'IntersectionObserverEntry' in WINDOW &&
  // Edge 15 and UC Browser lack support for `isIntersecting`
  // but we can use `intersectionRatio > 0` instead
  // 'isIntersecting' in window.IntersectionObserverEntry.prototype &&
  'intersectionRatio' in
    (WINDOW_PROPS.IntersectionObserverEntry as { prototype: object }).prototype;
