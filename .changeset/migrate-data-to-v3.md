---
"@ts-ics/migrate-data-to-v3": major
---

New package `@ts-ics/migrate-data-to-v3`: pure, typed functions that migrate objects stored with the ts-ics v2 types to the v3 types. #295

- `migrateCalendarToV3` and one function per component (`migrateEventToV3`, `migrateTodoToV3`, `migrateJournalToV3`, `migrateFreeBusyToV3`, `migrateAlarmToV3`, `migrateTimezoneToV3`, `migrateTimezonePropToV3`), with the v2 types as input (`V2IcsCalendar`, …).
- The migrated data generates the same calendar as v2 did, except where v2 broke RFC 5545 (see the package README).
