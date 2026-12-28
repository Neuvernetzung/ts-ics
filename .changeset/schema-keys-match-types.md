---
"@ts-ics/schema-zod": major
---

Match every schema to the keys of its type. #294

- **Breaking:** `zIcsJournal` no longer has `completed` and `percentComplete`, and `zIcsFreeBusy` no longer has `class`. `IcsJournal` and `IcsFreeBusy` never had them, and RFC 5545 allows COMPLETED and PERCENT-COMPLETE only in VTODO (§3.8.2.1, §3.8.1.8) and CLASS not in VFREEBUSY (§3.6.4). Zod strips these keys now.
