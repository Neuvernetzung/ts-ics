---
"ts-ics": minor
"@ts-ics/schema-zod": minor
---

Support VALARM inside VTODO (RFC 5545 §3.6.2, §3.6.6): `IcsTodo` now has an optional `alarms` property, which the parser, the generator and `schema-zod` handle the same way as on `IcsEvent`. Previously, alarms nested in a VTODO were dropped. #276
