---
"ts-ics": patch
---

Resolve `DTSTART` of `STANDARD`/`DAYLIGHT` sub-components with `TZOFFSETFROM` instead of `TZOFFSETTO` (RFC 5545 §3.6.5, #278), in both parsing and generation. Parsed timezone prop `start` instants are now the real transition instants (e.g. Europe/Berlin `DAYLIGHT` `DTSTART:19700329T020000` is `01:00Z`, not `00:00Z`), so they shift by the DST delta compared to before. `TZOFFSETFROM` is read through the line parser (parameters and any case are allowed); a missing `TZOFFSETTO` no longer throws a `TypeError`, and a missing or invalid `TZOFFSETFROM` throws a clear `Error`.
