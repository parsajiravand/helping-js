/**
 * Internal helpers shared by several modules. Not part of the public API: this module
 * is not listed in package.json "exports" and may change in any release.
 *
 * @module helping-js/core/_internal
 */

/**
 * Create or overwrite an own, enumerable property. Plain assignment of a `__proto__`
 * key (for example one that came from `JSON.parse`) would replace the target's
 * prototype instead of creating a property.
 */
export function setOwn(target: object, key: PropertyKey, value: unknown): void {
  if (key === '__proto__') {
    Object.defineProperty(target, key, {
      value,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  } else {
    (target as Record<PropertyKey, unknown>)[key] = value;
  }
}

/** True for own properties only (`Object.hasOwn` is ES2022; the build targets ES2018). */
export function hasOwn(target: object, key: PropertyKey): boolean {
  return Object.prototype.hasOwnProperty.call(target, key);
}
