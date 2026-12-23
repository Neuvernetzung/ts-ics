---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep every `ATTACH` of an event, todo and journal, with its parameters (RFC 5545 §3.8.1.1). #205

- **Breaking:** `IcsEvent`, `IcsTodo` and `IcsJournal` have `attachments?: IcsAttachment[]`, like `IcsAlarm`. Parsing fills `attachments` and no longer sets `attach`, which only kept the value of the last `ATTACH` line.
- `attach` is deprecated. A value given there is still generated, as a URI attachment ahead of `attachments` (skipped if `attachments` already holds that URI).
- A binary attachment keeps `FMTTYPE` as `formatType`; it was dropped before.
- `@ts-ics/schema-zod`: event, todo and journal schemas validate `attachments` with `zIcsAttachment`, which now accepts `formatType` on binary attachments.
