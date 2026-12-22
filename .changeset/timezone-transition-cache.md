---
"ts-ics": patch
---

Faster parsing and generation of dates with `TZID` (#279). `STANDARD`/`DAYLIGHT` onsets of a `VTIMEZONE` are now expanded once, cached per timezone, and looked up by binary search, instead of re-expanding every RRULE from its `DTSTART` for each date. Timezones are found through a cached `Map`, and the generator checks whether a `TZID` resolves without computing its offset. 2000 events with `TZID=Europe/Berlin` and a `VTIMEZONE` now parse in ~60 ms instead of ~17 s and generate in ~45 ms instead of ~35 s.
