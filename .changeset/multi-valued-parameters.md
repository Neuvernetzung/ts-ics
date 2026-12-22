---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Parse property parameters with a quote-aware model (RFC 5545 3.2, RFC 6868). #284

- **Breaking:** `Line.options` is now `Record<string, string | string[]>` (`LineOptions`). A parameter with several values (`MEMBER="mailto:a@x.de","mailto:b@x.de"`) or one that occurs more than once is an array; each value is unquoted and RFC 6868-decoded on its own. Before, the values were glued together (`a@x.de","b@x.de`) and a repeated parameter overwrote the first one.
- Unknown IANA and X- parameters are kept in `Line.options`, so custom `nonStandard` converters can read them.
- New helpers `getLineOptionValue` (single value, joined with `,` if the input had several) and `getLineOptionValues` (always an array).
- **Breaking:** attendee `member` and `delegatedFrom` are now `string[]`; `delegatedTo` (DELEGATED-TO, RFC 5545 3.2.5) is new. All three are generated as a comma-separated list of quoted CAL-ADDRESSes.
- `generateIcsOptions` accepts an array as `value` and writes it as a comma-separated list.
