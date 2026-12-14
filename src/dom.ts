/**
 * Browser DOM helpers — no-ops outside browsers, but avoid importing them in
 * Node-only SSR bundles.
 *
 * @module helping-js/core/dom
 */

type Target = EventTarget | string | null;
type ElementRef = Element | string | null;

function getEl<T>(el: T | string): T | Element | null {
  return typeof el === 'string' ? document.querySelector(el) : el;
}

/**
 * Parse an HTML string into its first node. Never pass untrusted input: this
 * uses `innerHTML` semantics.
 */
export function createElementFromHTML(html: string): ChildNode | null {
  if (typeof document === 'undefined') return null;
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
}

/** `addEventListener` that returns an unsubscribe function. */
export function on(
  el: Target,
  event: string,
  handler: EventListenerOrEventListenerObject,
  options?: boolean | AddEventListenerOptions
): () => void {
  if (typeof document === 'undefined') return () => {};
  const node = getEl(el);
  if (!node) return () => {};
  node.addEventListener(event, handler, options);
  return () => off(node, event, handler, options);
}

export function off(
  el: Target,
  event: string,
  handler: EventListenerOrEventListenerObject,
  options?: boolean | EventListenerOptions
): void {
  if (typeof document === 'undefined') return;
  const node = getEl(el);
  if (node) node.removeEventListener(event, handler, options);
}

/** Listen for a single event. Returns an unsubscribe function. */
export function once(
  el: Target,
  event: string,
  handler: EventListenerOrEventListenerObject,
  options?: AddEventListenerOptions
): () => void {
  return on(el, event, handler, { ...options, once: true });
}

export function insertBefore(el: ElementRef, ref: ElementRef): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  const r = getEl(ref);
  if (n && r && r.parentNode) r.parentNode.insertBefore(n, r);
}

export function insertAfter(el: ElementRef, ref: ElementRef): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  const r = getEl(ref);
  if (n && r && r.parentNode) r.parentNode.insertBefore(n, r.nextSibling);
}

export function prependTo(el: ElementRef, parent: ElementRef): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  const p = getEl(parent);
  if (n && p) p.insertBefore(n, p.firstChild);
}

export function appendTo(el: ElementRef, parent: ElementRef): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  const p = getEl(parent);
  if (n && p) p.appendChild(n);
}

export function hasClass(el: ElementRef, className: string): boolean {
  if (typeof document === 'undefined') return false;
  const n = getEl(el);
  return !!(n && n.classList && n.classList.contains(className));
}

/** Add one or more space-separated classes. */
export function addClass(el: ElementRef, className: string): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  if (n && n.classList) n.classList.add(...String(className).split(/\s+/).filter(Boolean));
}

/** Remove one or more space-separated classes. */
export function removeClass(el: ElementRef, className: string): void {
  if (typeof document === 'undefined') return;
  const n = getEl(el);
  if (n && n.classList) n.classList.remove(...String(className).split(/\s+/).filter(Boolean));
}

/**
 * Pin an element at viewport coordinates with `position: fixed`.
 */
export function viewportPositionToFixed(
  el: ElementRef,
  viewportPosition: { x: number; y: number }
): void {
  if (typeof document === 'undefined' || !viewportPosition) return;
  const node = getEl(el) as HTMLElement | null;
  if (!node) return;
  const { x, y } = viewportPosition;
  node.style.position = 'fixed';
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
}
