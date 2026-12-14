<p align="center">
  <a href="https://helping-js.netlify.app"><img src="https://i.ibb.co/JRs0Pzv1/helping-js.png" alt="helping-js logo" width="140"></a>
</p>

<h1 align="center">helping-js</h1>

<p align="center">
  Zero-dependency JavaScript and TypeScript utilities: type checks, 350+ ReDoS-tested regex patterns, form validation and small helpers.<br>
  ESM and CommonJS, fully typed, tree-shakeable, for Node.js, browsers, Deno and Bun.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/helping-js"><img src="https://img.shields.io/npm/v/helping-js?style=flat-square" alt="npm version"></a>
  <a href="https://github.com/parsajiravand/helping-js/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/parsajiravand/helping-js/ci.yml?branch=master&style=flat-square&label=CI" alt="CI status"></a>
  <a href="https://www.npmjs.com/package/helping-js"><img src="https://img.shields.io/npm/types/helping-js?style=flat-square" alt="TypeScript types included"></a>
  <a href="https://github.com/parsajiravand/helping-js/blob/master/package.json"><img src="https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square" alt="zero dependencies"></a>
  <a href="https://npmcharts.com/compare/helping-js"><img src="https://img.shields.io/npm/dm/helping-js?style=flat-square" alt="monthly downloads"></a>
  <a href="https://github.com/parsajiravand/helping-js/blob/master/LICENSE"><img src="https://img.shields.io/npm/l/helping-js?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://helping-js.netlify.app"><b>Documentation</b></a> ·
  <a href="https://helping-js.netlify.app/regex/">Regex patterns</a> ·
  <a href="https://helping-js.netlify.app/helpers/">Helpers</a> ·
  <a href="https://helping-js.netlify.app/form-validation/">Form validation</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

## Why helping-js

- **Small where it matters.** No dependencies, and every module is tree-shakeable: importing `isString` adds 29 bytes to your bundle, `RX_EMAIL` 33 bytes. The whole library is about 11 kB (minified and brotli-compressed).
- **Safe regular expressions.** None of the 353 patterns can backtrack exponentially (enforced by lint), and CI runs every one against adversarial inputs of up to 50,000 characters. Validators run in linear time, so they are safe on user input.
- **Typed, both module formats.** Native ES modules and CommonJS with generated TypeScript declarations for each. Type checkers are type guards, so they narrow in TypeScript.
- **Runs anywhere.** Node.js 18+, browsers, Deno, Bun and edge runtimes. Browser globals are accessed safely, so imports never throw during server-side rendering.

## Install

```bash
npm install helping-js
```

```bash
pnpm add helping-js
yarn add helping-js
bun add helping-js
```

In Deno, import with the `npm:` specifier: `import { isString } from 'npm:helping-js';`

## Quick start

```js
import { isString, isPlainObject } from 'helping-js';
import { RX_EMAIL, RX_UUID } from 'helping-js/core/regex';
import { kebabCase } from 'helping-js/core/string';

isString('hello'); // true
isPlainObject([]); // false
RX_EMAIL.test('ada@example.com'); // true
RX_UUID.test('123e4567-e89b-12d3-a456-426614174000'); // true
kebabCase('XMLHttpRequest'); // 'xml-http-request'
```

CommonJS works the same way:

```js
const { isString } = require('helping-js');
const { RX_EMAIL } = require('helping-js/core/regex');
```

Type checkers narrow types in TypeScript:

```ts
import { isString } from 'helping-js';

function label(value: unknown): string {
  return isString(value) ? value.toUpperCase() : 'n/a'; // value: string here
}
```

## Modules

Import each module from its own path; `helping-js` itself is the same as `helping-js/core/types`.

| Import path                        | What's inside                                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `helping-js/core/types`            | Type checkers: `isString`, `isNumber`, `isNumeric`, `isPlainObject`, `isPromise`, `isDate`, … |
| `helping-js/core/regex`            | 124 general patterns: email, URL, IPv4/IPv6, UUID, ISO dates, hex colors, credit cards, …     |
| `helping-js/core/phones-regex`     | 191 phone number formats by country (`RX_PHONE_US`, `RX_PHONE_DE`, …)                         |
| `helping-js/core/currencies-regex` | 38 currency formats (`RX_CURRENCY_USD`, `RX_CURRENCY_EUR`, …)                                 |
| `helping-js/core/validate`         | `validate(data, rules)` with RegExp or function rules                                         |
| `helping-js/preset/form`           | Form preset: type checkers, `RX_EMAIL`, `RX_URL`, `RX_PHONE` and `validate`                   |
| `helping-js/core/support`          | Environment flags: `IS_BROWSER`, `HAS_WINDOW_SUPPORT`, `HAS_TOUCH_SUPPORT`, …                 |
| `helping-js/core/safe-types`       | SSR-safe `WINDOW`, `DOCUMENT`, `NAVIGATOR`, `Element`, `File`, …                              |
| `helping-js/core/string`           | `camelCase`, `kebabCase`, `snakeCase`, `titleCase`, `randString`, …                           |
| `helping-js/core/number`           | `randInt`, `randChoice`, `between`, `strPad`, …                                               |
| `helping-js/core/array`            | `arrayDiff`, `arrayDistinct`, `splitArray`, `groupArray`, `arrayFlat`, …                      |
| `helping-js/core/object`           | `dotGet`, `dotSet`, `unset`, `objectOnly`, `objectExcept`, …                                  |
| `helping-js/core/async`            | `debounceTrailing`, `debounceImmediate`, `retry`, `waitFor`, `promiseTimeout`, …              |
| `helping-js/core/date`             | `parseISO`, `addDate`, `getCalendar`, `getMonthStart`, …                                      |
| `helping-js/core/url`              | `pathJoin`, `getUrlParam`                                                                     |
| `helping-js/core/function`         | `resolveValueOrGetter`, `mapObjectTree`, …                                                    |
| `helping-js/core/value`            | `isEmptyValue`                                                                                |
| `helping-js/core/advanced`         | `binarySearch`, `Cache`, `attachCache`, `windowLoaded`, …                                     |
| `helping-js/core/tree`             | `TreeData`, `walkTreeData`                                                                    |
| `helping-js/core/dom`              | DOM helpers for the browser                                                                   |

Every module has a page with its full API in the [documentation](https://helping-js.netlify.app).

## Validate forms

`validate` checks an object against rules, each a RegExp (tested against `String(value)`) or a predicate:

```js
import { validate, RX_EMAIL, isNumber } from 'helping-js/preset/form';

validate({ email: 'ada@example.com', age: 36 }, { email: RX_EMAIL, age: isNumber });
// { valid: true, errors: {} }

validate({ email: 'not-an-email' }, { email: RX_EMAIL, age: isNumber });
// { valid: false, errors: { email: false, age: false } }
```

## Use from a CDN

The `.mjs` files are standard ES modules, so they load directly in the browser. Pin an exact version in production:

```html
<script type="module">
  import { isString } from 'https://unpkg.com/helping-js@3.1.0/core/types.mjs';
  import { RX_EMAIL } from 'https://unpkg.com/helping-js@3.1.0/core/regex.mjs';
</script>
```

## Good to know

- **Phone and currency patterns check formats, not facts.** They match the usual shape of a number or amount in each country. To know that a phone number can actually exist, use [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js).
- **`RX_EMAIL` is a pragmatic check** (no spaces, one `@`, a dotted domain), not full RFC 5322 validation.
- **Search patterns versus validators.** A few unanchored patterns that look for HTML tags or JSON fragments in larger text (`RX_HTML_TAG`, `RX_HTML_TAGS`, `RX_JSON_*`) can take quadratic time on very long input; cap the length of user-supplied text before searching it. Anchored validators such as `RX_EMAIL` or `RX_UUID` are linear.
- **Prototype-pollution safe.** `dotSet` and `unset` ignore `__proto__`, `constructor` and `prototype` path segments and never write through inherited properties.

## Compatibility

- Node.js 18 or newer (CommonJS and ESM), Deno, Bun and edge runtimes.
- Browsers with ES2018 support: all evergreen browsers and Safari 12+. Internet Explorer is not supported.
- TypeScript: types resolve under every `moduleResolution` mode (`node10`, `node16`/`nodenext` and `bundler`), checked with Are the Types Wrong.

## When to reach for something else

helping-js is a small, dependency-free toolbox. Bigger libraries do some jobs better:

- [validator.js](https://github.com/validatorjs/validator.js) for exhaustive string validation with locale options.
- [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js) for real phone number parsing and validation.
- [Zod](https://zod.dev) or [Valibot](https://valibot.dev) for schema validation with typed output.
- [es-toolkit](https://es-toolkit.dev) or [lodash](https://lodash.com) for a much larger set of general utilities.

## Contributing

Bug reports, new patterns and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project, then open an issue or a pull request. Please report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
