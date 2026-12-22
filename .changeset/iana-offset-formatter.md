---
"ts-ics": patch
---

Compute IANA timezone offsets (TZID without a matching `VTIMEZONE`) with one cached `Intl.DateTimeFormat` per timezone and `formatToParts` instead of two `toLocaleString` calls and date-string parsing per date, about 30x faster (#280). The validity check shares the same cache. Offsets no longer depend on the process timezone: before, a wall clock falling into a DST gap or fold of the server's `TZ` could produce an offset that was off by an hour.
