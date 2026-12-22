---
"ts-ics": patch
---

Never use the process timezone for a `TZID` that matches neither a `VTIMEZONE` nor an IANA timezone (#275). Such times are now parsed as floating times (wall clock as UTC fields, `local.timezone` keeps the `TZID`, `local.tzoffset` is `+0000`), so results no longer depend on the server's `TZ`. The generator no longer writes an unresolvable `TZID`: it writes the local wall clock as a floating time. The new `onUnknownTimezone: "floating" | "throw"` option of the parse and generate functions (calendar, event, todo, journal, freebusy, timestamps) makes this explicit; `"throw"` throws an `Error` instead.

`generateIcsLocalDateTime` no longer takes the unused UTC `date` as its first argument: call it as `generateIcsLocalDateTime(local, timezones, { onUnknownTimezone })`.
