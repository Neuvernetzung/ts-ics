---
"ts-ics": patch
---

Never use the process timezone for a `TZID` that matches neither a `VTIMEZONE` nor an IANA timezone (#275). Such times are now parsed as floating times (the wall clock as the UTC fields of `date`, `timezone` keeps the `TZID`), so results no longer depend on the server's `TZ`. The generator no longer writes an unresolvable `TZID` (see #293 for how such dates are written). The new `onUnknownTimezone: "floating" | "throw"` option of the parse and generate functions (calendar, event, todo, journal, freebusy, timestamps) makes this explicit; `"throw"` throws an `Error` instead.
