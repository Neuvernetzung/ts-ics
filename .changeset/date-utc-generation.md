---
"ts-ics": patch
---

Never write a `TZID` parameter on `VALUE=DATE` values, and always write `CREATED`, `LAST-MODIFIED` and `COMPLETED` in UTC, as RFC 5545 requires, even when the date object has a `local` timezone.
