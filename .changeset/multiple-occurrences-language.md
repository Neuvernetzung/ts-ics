---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep every `CATEGORIES` line, and every `TZNAME` line in `STANDARD`/`DAYLIGHT`, each with its own `LANGUAGE` (RFC 5545 §3.8.1.2, §3.8.3.2). #286

- **Breaking:** `categories` (event, todo, journal) is `IcsCategories[]`: one entry per `CATEGORIES` line, `{ value: string[], language?, nonStandard?, iana? }`. Lines are no longer merged into one `string[]`, and each is written as its own line.
- **Breaking:** the timezone prop `name?: string` is now `names?: IcsTimezoneName[]` (`{ value, language?, nonStandard?, iana? }`). `TZNAME` values are now escaped and unescaped as TEXT.
- New `convertIcsTimezoneName` and `generateIcsTimezoneName`; `convertIcsCategories` returns one `IcsCategories` per line and `generateIcsCategories` takes one.
- `@ts-ics/schema-zod`: new `zIcsCategories` and `zIcsTimezoneName`; the schemas follow the new shapes.
