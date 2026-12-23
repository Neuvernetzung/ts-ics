---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep every `COMMENT`, and every `DESCRIPTION` of a journal (RFC 5545 §3.8.1.4, §3.8.1.5). #200

- **Breaking:** `comment` is replaced by `comments: IcsText[]` in events, todos, journals, free/busy and timezone props (`STANDARD`, `DAYLIGHT`). Each `COMMENT` line becomes one entry.
- **Breaking:** in journals `description` is replaced by `descriptions: IcsText[]`. Events, todos and alarms keep a single `description`.
- Generating an object of the old shape still works: a `comment` (or a journal's `description`) is written as the first line, before the entries of `comments` (or `descriptions`).
- `@ts-ics/schema-zod`: schemas follow the new shapes.
