---
title: Usage
description: Install helping-js from npm, use ESM or CommonJS, a CDN, TypeScript types, and optional v3 helper modules — official helping-js package documentation.
---
# Usage

Simple utils for JavaScript: type checkers, regex patterns, and environment support flags.

**helping-js** is vanilla JavaScript with **no external dependencies**. It ships CommonJS and native ES modules with TypeScript types, and works in Node.js 18+, modern browsers, Deno and Bun.

## Installation
```bash
npm install helping-js --save
```
```bash
yarn add helping-js
```
## Usage
1. You can import in your js file es6 (modules,vue,react,...)

```javascript
import { isString } from 'helping-js/core/types'

console.log(isString('test')) // true
console.log(isString(true)) // false
```
2. You can import in your js file es5 (nodejs)
```javascript
var { isString } = require('helping-js/core/types')

console.log(isString('test')) // true
console.log(isString(true)) // false
```
3. You can use it from a CDN, no bundler needed: import the ES module build (`.mjs` files). Pin an exact version in production, e.g. `https://unpkg.com/helping-js@3.1.0/core/types.mjs`.
```javascript
import { isString } from 'https://unpkg.com/helping-js@3/core/types.mjs'

console.log(isString('test')) // true
console.log(isString(true)) // false
```

4. **TypeScript**: The package ships with declaration files (`.d.ts`). Import from `helping-js/core/types` (or other subpaths) and you get full type checking.

5. **Helper modules (v3+)**: Optional utilities live under `helping-js/core/number`, `core/string`, `core/value`, `core/array`, `core/object`, `core/function`, `core/async`, `core/url`, `core/date`, `core/advanced`, `core/tree`, and `core/dom` (browser-only). Start at [Helpers overview](/helpers/) for cross-framework samples, then open a **dedicated page per module** (e.g. [Number](/helpers/number/), [Async](/helpers/async/), [DOM](/helpers/dom/)) for API tables and focused examples.