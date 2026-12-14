/**
 * URL helpers (ported from helper-js). getUrlParam is browser-only.
 *
 * @module helping-js/core/url
 */

/** Join URL / path segments with single slashes. Falsy segments are skipped. */
export function pathJoin(...parts: Array<string | null | undefined>): string {
  return parts
    .filter(Boolean)
    .map((p, i) => {
      let s = String(p).replace(/\\/g, '/');
      if (i > 0) s = s.replace(/^\/+/, '');
      if (i < parts.length - 1) s = s.replace(/\/+$/, '');
      return s;
    })
    .join('/');
}

/**
 * Read query param from current location (browser). Returns undefined in Node or if no document.
 */
export function getUrlParam(name: string, url?: string): string | undefined {
  if (typeof document === 'undefined' && url == null) return undefined;
  const search =
    url != null
      ? (() => {
          try {
            return new URL(url, 'http://x').search;
          } catch {
            return '';
          }
        })()
      : typeof document !== 'undefined'
        ? window.location.search
        : '';
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  return params.get(name) ?? undefined;
}
