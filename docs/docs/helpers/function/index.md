# Function (`helping-js/core/function`)

Higher-order helpers: resolve getters, limit call count, poll for changes, bind `this`, async `finally`, compose pipelines, and map a tree of plain objects/arrays.

## Imports

```javascript
import {
  resolveValueOrGetter,
  executeWithCount,
  watchChange,
  bindContext,
  applyFinally,
  joinFunctionsByResult,
  joinFunctionsByNext,
  mapObjectTree,
} from 'helping-js/core/function'
```

## API

| Function | Role |
| --- | --- |
| `resolveValueOrGetter(x, ...args)` | Call if function, else return value |
| `executeWithCount(fn, count)` | Stops returning results after `count` calls |
| `watchChange(getValue, fn, intervalMs?)` | `setInterval` poll; calls `fn` when the value changes (`Object.is`) |
| `bindContext(fn, ctx)` | `fn.bind(ctx)` |
| `applyFinally(asyncFn, onFinally)` | Async wrapper; runs `onFinally` after completion |
| `joinFunctionsByResult(...fns)` | Last result wins (sequential void-ish) |
| `joinFunctionsByNext(...fns)` | Left-to-right `r = fn(r)` reducer |
| `mapObjectTree(obj, mapper)` | New tree of plain objects and arrays; `mapper(value, key, parent)` runs bottom-up on every object key. Dates, Maps and class instances pass through untouched |

## Samples

**Config or thunk**

```javascript
const port = resolveValueOrGetter(cfg.port, cfg)
```

**Map API payload**

```javascript
const next = mapObjectTree(payload, (value, key) =>
  key === 'email' ? String(value).trim() : value
)
```

**Express middleware with cleanup**

```javascript
import { applyFinally } from 'helping-js/core/function'

const handler = applyFinally(async (req, res) => {
  await work()
}, () => release(req.id))
```

[Back to Helpers overview](/helpers/)
