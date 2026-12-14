# Array (`helping-js/core/array`)

Array utilities: indexing, diffing, chunking, deduping, filtering. Uses `Array.isArray` via [`isArray` from `core/types`](/types/).

## Imports

```javascript
import {
  arrayRemove,
  arrayRemoveBySortedIndexes,
  arrayAt,
  arrayFirst,
  arrayLast,
  arrayDiff,
  indexesOf,
  getArrayItemSiblingsByOffsets,
  toArrayIfNot,
  splitArray,
  groupArray,
  arrayDistinct,
  arrayBetween,
  arrayWithoutEnd,
  arrayFlat,
  arrayFilter,
  arrayWithout,
} from 'helping-js/core/array'
```

## Highlights

| Function | Role |
| --- | --- |
| `arrayAt(arr, n)` | Supports negative indices |
| `arrayDiff(a, b)` | Multiset diff `[onlyInA, onlyInB]`, duplicates kept; any order (SameValueZero, like `includes`) |
| `splitArray(arr, n)` | Chunks of `n` items (the last may be shorter); `[]` when `n` is below 1 |
| `groupArray(arr, groupCount)` | `groupCount` groups whose sizes differ by at most one |
| `arrayDistinct(arr)` | Unique values (Set) |
| `arrayWithout(arr, ...items)` | Exclude values |

## Samples

**Pagination chunks**

```javascript
const pages = splitArray(items, 20)
const page0 = pages[0] ?? []
```

**Remove duplicates**

```javascript
const ids = arrayDistinct(rawIds)
```

**Multiset diff (any order, duplicates counted)**

```javascript
const [onlyLeft, onlyRight] = arrayDiff([2, 1, 2], [3, 2])
// onlyLeft: [1, 2], onlyRight: [3]
```

**React: normalise prop to array**

```javascript
import { toArrayIfNot } from 'helping-js/core/array'

const list = toArrayIfNot(props.id) // string | string[] -> string[]
```

**Vue: neighbours**

```javascript
import { getArrayItemSiblingsByOffsets } from 'helping-js/core/array'

const [prev, next] = getArrayItemSiblingsByOffsets(rows, activeRow, [-1, 1])
// prev is undefined on the first row, next on the last
```

[Back to Helpers overview](/helpers/)
