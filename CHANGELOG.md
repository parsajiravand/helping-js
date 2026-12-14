# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.1.0] - Unreleased

### Security

- Fixed regular-expression denial of service (ReDoS). Exponential backtracking in `RX_FILE_PATH` and the 14 `RX_HTML_TAG*` patterns let a 1,000-character string run for more than 20 seconds. Quadratic backtracking in `RX_EMAIL`, `RX_NUMBER` (used by `isNumeric`), `RX_HASH_ID`, `RX_TRIM_RIGHT`, `RX_LEADING_TRAILING_WHITESPACE`, the 9 `RX_HTML_TAG*ATTRIBUTE*` patterns, `kebabCase` and `pathJoin` took 0.6 to 1 second on 50,000 characters; all now finish in under a millisecond. No pattern can backtrack exponentially any more (enforced with `eslint-plugin-regexp`), and a test runs every pattern against adversarial input.
- `dotSet` and `unset` no longer follow inherited properties, so a path such as `toString.name` can no longer change built-in objects.
- `objectMap`, `objectOnly`, `objectExcept`, `withoutUndefined`, `mapObjects` and `mapObjectTree` copied a `__proto__` key (which `JSON.parse` creates as an ordinary key) by assignment. That replaced the result's prototype, so the result inherited whatever the input put there, for example `isAdmin: true`. They now keep `__proto__` as an ordinary own key.

### Added

- Native ES module build (`core/*.mjs`) with matching type declarations (`core/*.d.mts`), next to the CommonJS build. `import` now loads real ES modules, which also makes CDN imports work.
- Complete TypeScript declarations, generated from the source. The hand-written declarations in 3.0.0 were missing 177 phone patterns, 34 currency patterns and 15 general patterns.
- `sideEffects: false` and pure annotations, so bundlers drop everything you do not import (`RX_EMAIL` alone is 33 bytes brotli-compressed).
- `helping-js/package.json` export.

### Changed

- Source rewritten in TypeScript. Output now targets ES2018 instead of ES5; 3.0.0 already relied on `Promise`, `Map`, `URL` and other APIs that Internet Explorer lacks. `engines` now states Node.js 18 or newer.
- `camelCase` treats `-`, `_` and whitespace as word separators and removes them: `'foo-bar'` gives `'fooBar'` (was `'foo-Bar'`) and `'foo_bar'` gives `'fooBar'` (was unchanged). Letters after other punctuation are no longer capitalized.
- `kebabCase` and `snakeCase` split acronyms: `'XMLHttpRequest'` gives `'xml-http-request'` (was `'xmlhttp-request'`). `kebabCase` also collapses mixed separators: `'foo - bar'` gives `'foo-bar'` (was `'foo---bar'`), and `snakeCase` now collapses and trims separators the same way: `' foo  bar '` gives `'foo_bar'` (was `'_foo_bar_'`).
- `getArrayItemSiblingsByOffsets` returns one entry per offset, with `undefined` past either end of the array, instead of dropping missing neighbours. `const [prev, next] = getArrayItemSiblingsByOffsets(rows, row, [-1, 1])` used to give the next row as `prev` on the first row. The return type is now `(T | undefined)[]`.
- `mapObjectTree` maps bottom-up, like a `JSON.parse` reviver: nested plain objects and arrays are rebuilt first, and the mapper receives the rebuilt value. What the mapper returns is no longer walked again.
- `arrayDiff` no longer requires sorted input. It computes a multiset difference with SameValueZero equality in linear time.
- `validate` accepts any object type (so interface-typed data type-checks) and treats `null` or `undefined` data as an empty object.
- `RX_EMAIL` rejects empty domain labels (`a@b..c`).
- `RX_HTML_TAG*` accept tag names with digits and hyphens (`h1`, `my-element`) and require whitespace before attributes.
- Tooling: tsdown build, Vitest with unit tests for every module except the browser-only `core/dom`, enforced coverage thresholds, ESLint 10, publint and Are the Types Wrong checks, size budgets, CI on Node.js 18 to 26, and npm releases with provenance.

### Deprecated

- 26 duplicate or misleading patterns, to be removed in v4: `RX_URL_PATH`, `RX_URL_QUERY` and `RX_URL_FRAGMENT` (identical to `RX_URL`), `RX_JSON_ARRAY_ELEMENT_FIRST`, `_MIDDLE` and `_LAST`, and 20 `RX_HTML_TAG_*` aliases of `RX_HTML_TAG` or `RX_HTML_TAG_ATTRIBUTE`. Editors show the replacement for each.

### Fixed

- `arrayDiff` reported duplicates on the wrong side (`[1, 1, 2]` against `[1, 2, 2]` gave `[[2], [1]]`) and never returned for `NaN`, objects or mixed types.
- `RX_IPV6` matched any string containing an IPv6-like part (`'zzz1::zzz'`).
- `RX_ISO_DATE_TIME_TZ` and `RX_TIME_24H_MS_TZ` matched strings such as `'garbage +05:00'`.
- `RX_ISO_DATE_TIME_MS` and 36 currency patterns accepted any character as the decimal or thousands separator (`'1x234,56€'` passed as EUR).
- `pathJoin` dropped the trailing slash when an empty segment followed (`pathJoin('a/', 'b/', '')` gave `'a/b'`).
- `dotSet` replaced existing arrays, Maps and class instances with plain objects (`dotSet({ a: [1, 2] }, 'a.0', 9)` gave `{ a: { 0: 9 } }`).
- `promisePin` did not throw falsy rejection reasons such as `0` or `undefined`.
- `validate` gave alternating results for regular expressions with the `g` or `y` flag.
- `isEvent` threw a `ReferenceError` where `Event` is not defined.
- `isFile` returned `false` for real `File` objects in Node.js 20+, Deno and Bun.
- `reverseString` broke emoji and other characters outside the Basic Multilingual Plane.
- `splitArray` with a chunk size below 1, and `groupArray` with an infinite group count, never returned and ran out of memory. Both now return `[]`.
- `Cache` with a negative `maxSize` hung on the first `set`. A negative or `NaN` size now keeps nothing.
- `joinRows` threw a `TypeError` for keys that are also `Object.prototype` names, such as `constructor` or `toString`.
- `mapObjectTree` turned `Date`, `Map` and class-instance values into empty objects, and recursed until the stack overflowed when the mapper wrapped values in new objects. It now walks only plain objects and arrays.
- `groupArray` could leave groups empty while others held several items (`groupArray([1, 2, 3, 4, 5], 4)` gave `[[1, 2], [3, 4], [5], []]`). Group sizes now differ by at most one.
- `arrayWithoutEnd` kept items when `n` was larger than the array (`arrayWithoutEnd([1, 2, 3, 4], 5)` gave `[1, 2, 3]`).
- `addDate` overflowed into the following month (January 31 plus one month gave March 2 or 3); it now stops at the month's last day, as date-fns, Moment.js and Luxon do. Hours, minutes and seconds are now added as elapsed time; on the night clocks go back, adding one hour to 01:30 used to move two real hours.
- `TreeData#clone` copied only the outer array when the data was an array of trees, so the clone shared every node with the original.
- `dotSet` created the first part of a path such as `a.b.__proto__.x` before refusing it. Rejected paths now leave the object untouched.
- `watchChange` called `fn` on every poll while the value stayed `NaN`.
- `resolveArgsByType` never matched the `'boolean'`, `'bigint'`, `'symbol'` or `'undefined'` types.
- `retry` waited `delay` ms once more after the last failed attempt. With `times` below 1 it rejected with `undefined` without calling `fn`; it now always makes at least one attempt.
- `titleCase` skipped non-ASCII letters at the start of a word (`'élan'` gave `'éLan'`).
- Documentation: the `groupArray` entry described a different function (`groupArray(arr, getMark)` returning a `Map`). CDN examples pointed at CommonJS files and could not work; pattern tables now show the real patterns (many were outdated or rendered without their backslashes) and no longer list 8 constants that never existed.

---

## [3.0.0] - 2026-03-24

### Added

- **Helper modules** (ported from helper-js patterns): `core/number`, `core/string`, `core/value` (`isEmptyValue`), `core/array`, `core/object`, `core/function`, `core/async`, `core/url`, `core/date`, `core/advanced`, `core/tree`, `core/dom`. Each has matching `.d.ts` and `package.json` exports.
- **Fixes vs upstream**: `strPad` returns the padded string; `arrayDiff` duplicate-count branch uses `diff === 1` like the first branch; `debounceImmediate` uses spread `...args`; `TreeData.clone` performs a proper deep clone; `viewportPositionToFixed` sets `top` from `y`.
- **Docs**: `docs/HELPER_INVENTORY.md` maps helper-js concepts to these modules. VuePress **Helpers** page lists subpath imports. Jest tests in `test/helper-modules.test.js`.

### Notes

- **`core/dom`**: intended for browsers; guards avoid throwing when `document` is missing, but prefer not importing DOM helpers in Node-only SSR bundles.
- **`core/types`**: unchanged semantics for existing type helpers (see inventory for name collisions with other libraries).

---

## [2.0.0] - 2026-03-15

### Added

- **TypeScript support**: Declaration files (`.d.ts`) for all public modules (`core/types`, `core/regex`, `core/support`, `core/safe-types`, `core/phones-regex`, `core/currencies-regex`, `core/validate`, `preset/form`). The package includes a `types` field for IDE and TypeScript consumers.
- **Package exports**: Proper `exports` field in `package.json` for subpath resolution (`helping-js/core/types`, `helping-js/core/regex`, etc.) so Node and bundlers resolve entry points correctly.
- **Schema/rule-based validation**: `validate(obj, rules)` in `helping-js/core/validate`. Rules can be a RegExp or a function `(value) => boolean`. Returns `{ valid, errors }`. No dependencies; uses existing types and regex.
- **Form preset**: `helping-js/preset/form` (and `helping-js/core/preset/form`) re-exports type checkers (`isString`, `isNumber`, `isNumeric`, etc.), `RX_EMAIL`, `RX_URL`, `RX_PHONE`, and `validate` for one-line form validation setup.
- **Form validation docs**: New “Form validation” doc page with Vue 3 and React examples using `validate()` and the form preset.
- **Setup / Usage in your project docs**: Expanded “Setup” documentation with many examples per stack: Node (CJS and ESM), Express (routes and middleware), Vue 3 (Composition API, Options API, full form), React (hooks, class component, full form), Vite, Next.js (API routes and client components), Create React App, and CDN. Multiple samples per section (imports, type checkers, validate, regex, preset).
- **Testing**: Jest-based test suite with 50+ unit tests for type checkers, regex patterns, support flags, and `validate()`. Run with `npm test`.
- **Linting and formatting**: ESLint and Prettier for `src/`, with `npm run lint` and `npm run format` scripts.
- **CI**: GitHub Actions workflow (`.github/workflows/ci.yml`) that runs lint, test, and build on push and pull requests.

### Changed

- **Main entry**: `main` now points to `./core/types.js` (no longer the missing `./index.js`). Use subpath imports, e.g. `helping-js/core/types`, `helping-js/core/regex`, `helping-js/core/support`.
- **Support module**: The support module file was renamed from `supoort.js` to `support.js`. Import from `helping-js/core/support` (docs and exports now match; the old path `core/supoort.js` no longer exists).
- **Build**: Upgraded from Babel 6 to Babel 7 (`@babel/cli`, `@babel/core`, `@babel/preset-env`). Build is cross-platform via a Node script (`scripts/clean-core.js`) instead of `rm -rf`.
- **Publish**: Added `prepublishOnly` so `npm run build` runs before every publish, ensuring `core/` is always up to date.
- **RX_IP**: Now correctly matches IPv4 addresses (alias of `RX_IPV4`). Previously it used the same pattern as `RX_URL`.
- **RX_PHONE_GQ**: Fixed Equatorial Guinea phone regex; the pattern now correctly matches prefixes 222–229 (was `[222-229]`, now `22[2-9]`).
- **Comments and docs**: Fixed typos in comments and documentation (e.g. "character", "before", "information", "Internet Explorer", "exists").

### Removed

- **uglify-js**: Removed unused devDependency.
- **Travis badge**: Removed from README; CI is now GitHub Actions.

### Fixed

- Packaging: Only `core/` is published; `main` and `exports` now point to files that exist in the package.
- CDN usage: Docs and README now use the correct unpkg URL (without `browse`) for ESM imports, e.g. `https://unpkg.com/helping-js/core/types.js`.

---

## [1.0.3] - Previous

- Initial public release with type checkers, regex patterns, support flags, and safe-types.

[3.1.0]: https://github.com/parsajiravand/helping-js/releases/tag/v3.1.0
[3.0.0]: https://www.npmjs.com/package/helping-js/v/3.0.0
[2.0.0]: https://www.npmjs.com/package/helping-js/v/2.0.0
[1.0.3]: https://www.npmjs.com/package/helping-js?activeTab=versions
