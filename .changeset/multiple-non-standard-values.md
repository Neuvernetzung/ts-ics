---
"ts-ics": major
---

Keep every occurrence of a configured `nonStandard` property (RFC 5545 §3.6: `x-prop` MAY occur more than once). #322

- **Breaking:** `convert` of a `nonStandard` parse option now receives an object `{ line, lines }` (`ConvertNonStandardValueProps`) instead of the line. `line` is the last occurrence (as before), `lines` every occurrence in input order. `schema` validates the value returned by `convert`.
  Migration: `convert: (line) => line.value` becomes `convert: ({ line }) => line.value`.
- `generate` of a `nonStandard` generate option may return `Line[]` to write one line per entry.
