---
"ts-ics": major
"@ts-ics/schema-zod": major
---

ts-ics v3 follows RFC 5545 closely: every property keeps its parameters, properties that may occur more than once are arrays, and unknown content is kept, so calendars round trip without loss. See the [migration guide](https://github.com/Neuvernetzung/ts-ics/blob/master/packages/ts-ics/MIGRATION.md) for every breaking change with before and after examples, and use `@ts-ics/migrate-data-to-v3` to migrate objects stored with the v2 types. #297
