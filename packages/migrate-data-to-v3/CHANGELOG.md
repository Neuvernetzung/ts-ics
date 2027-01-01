# @ts-ics/migrate-data-to-v3

## 3.0.1

### Patch Changes

- Updated dependencies [39a6817]
  - ts-ics@3.0.1

## 3.0.0

### Major Changes

- 43c16ae: New package `@ts-ics/migrate-data-to-v3`: pure, typed functions that migrate objects stored with the ts-ics v2 types to the v3 types. #295
  
  - `migrateCalendarToV3` and one function per component (`migrateEventToV3`, `migrateTodoToV3`, `migrateJournalToV3`, `migrateFreeBusyToV3`, `migrateAlarmToV3`, `migrateTimezoneToV3`, `migrateTimezonePropToV3`), with the v2 types as input (`V2IcsCalendar`, …).
  - The migrated data generates the same calendar as v2 did, except where v2 broke RFC 5545 (see the package README).

### Patch Changes

- Updated dependencies [f9121f2]
- Updated dependencies [9537589]
- Updated dependencies [b2bc284]
- Updated dependencies [ab772af]
- Updated dependencies [5d1666d]
- Updated dependencies [4f8c4ff]
- Updated dependencies [b9512b7]
- Updated dependencies [6f94cc4]
- Updated dependencies [eda6544]
- Updated dependencies [266df3c]
- Updated dependencies [264a9cd]
- Updated dependencies [07f40f8]
- Updated dependencies [da2b877]
- Updated dependencies [1db70f2]
- Updated dependencies [431e895]
- Updated dependencies [5bf35bb]
- Updated dependencies [23c25f9]
- Updated dependencies [d5e607f]
- Updated dependencies [9645762]
- Updated dependencies [6b9c1f4]
- Updated dependencies [838116f]
- Updated dependencies [42d6684]
- Updated dependencies [fcdd88e]
- Updated dependencies [ca6586f]
- Updated dependencies [725bf9b]
- Updated dependencies [1973b02]
- Updated dependencies [60d7d98]
- Updated dependencies [27e581e]
- Updated dependencies [146d0c6]
- Updated dependencies [287f2e6]
- Updated dependencies [a460b6c]
- Updated dependencies [db96337]
- Updated dependencies [a68c883]
- Updated dependencies [bd5a222]
- Updated dependencies [b0a5224]
- Updated dependencies [15ad153]
- Updated dependencies [21af371]
- Updated dependencies [287f2e6]
- Updated dependencies [f7fb639]
  - ts-ics@3.0.0
