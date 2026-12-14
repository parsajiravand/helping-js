/**
 * URL helpers (ported from helper-js). getUrlParam is browser-only.
 *
 * @module helping-js/core/url
 */

/** Strip trailing `/` without a `/\/+$/` regex, which is quadratic on long slash runs. */
function trimTrailingSlashes(s: string): string {
  let end = s.length;
  while (end > 0 && s.charCodeAt(end - 1) === 47 /* "/" */) end--;
  return s.slice(0, end);
}

/**
 * Join URL / path segments with single slashes. Falsy segments are skipped; a leading
 * slash on the first segment and a trailing slash on the last one are kept.
 *
 * @example
 * pathJoin('/api/', '/users/', '42'); // '/api/users/42'
 */
export function pathJoin(...parts: Array<string | null | undefined>): string {
  const segments = parts.filter(Boolean) as string[];
  return segments
    .map((p, i) => {
      let s = String(p).replace(/\\/g, '/');
      if (i > 0) s = s.replace(/^\/+/, '');
      if (i < segments.length - 1) s = trimTrailingSlashes(s);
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
