---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep every `ATTACH` of an event, todo and journal, with its parameters (RFC 5545 §3.8.1.1). #205

- **Breaking:** `attach` is replaced by `attachments?: IcsAttachment[]` on `IcsEvent`, `IcsTodo` and `IcsJournal`, like on `IcsAlarm`. `attach` only kept the value of the last `ATTACH` line and is no longer parsed or generated.
- A binary attachment keeps `FMTTYPE` as `formatType`; it was dropped before.
- `@ts-ics/schema-zod`: event, todo and journal schemas validate `attachments` with `zIcsAttachment`, which now accepts `formatType` on binary attachments.
