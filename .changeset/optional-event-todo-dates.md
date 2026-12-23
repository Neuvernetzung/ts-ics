---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Fix the required and optional properties of VEVENT and VTODO (RFC 5545 §3.6.1, §3.6.2). #289

- **Breaking:** `IcsEvent.summary` is optional.
- **Breaking:** `IcsEvent` may have neither `end` nor `duration`; they still must not occur together. `getEventEnd` then returns the start plus one day for a `DATE` start, and the start itself for a `DATE-TIME` start.
- **Breaking:** `IcsTodo` may have `start` alone or `start` with `due`. `due` and `duration` still must not occur together, and `duration` needs `start`.
- `IcsEvent.start` stays required. RFC 5545 only requires `DTSTART` in a calendar without `METHOD`, but nearly every event has a start.
- `@ts-ics/schema-zod`: `zIcsEvent`, `zIcsDurationOrEnd` and `zIcsDurationOrDue` follow the new types. Before, `zIcsDurationOrDue` dropped `start` from a todo without `duration`.
