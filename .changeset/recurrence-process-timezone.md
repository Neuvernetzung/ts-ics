---
"ts-ics": major
---

Recurrences and `VTIMEZONE` onsets no longer depend on the timezone of the process (#346).

- `STANDARD`/`DAYLIGHT` RRULEs are expanded on their local time in `TZOFFSETFROM` (RFC 5545 §3.6.5). West of UTC, `BYDAY=-1SU` landed on the wrong Sunday before, so a DATE-TIME with a `TZID` that refers to a `VTIMEZONE` could get the wrong offset near a transition, when parsing and generating.
- **Breaking:** `extendByRecurrenceRule` works on the UTC fields of `start` instead of the local fields of the process, e.g. the time of day, the weekday of `BYDAY` and the day of `BYMONTHDAY`. In a process with `TZ=UTC` nothing changes.
- `start` of `extendByRecurrenceRule` may be a date object like `event.start`. With a `timezone`, looked up in the new `timezones` option (the `VTIMEZONE`s of the calendar) or as an IANA timezone, the occurrences keep its wall clock across DST changes (RFC 5545 §3.3.10), and a wall clock in a gap or overlap is resolved like any DATE-TIME with `TZID` (§3.3.5).
- `BYDAY` with `MONTHLY`/`YEARLY` computes the n-th weekday directly instead of walking every day of the month or year, which makes the onsets of a `VTIMEZONE` much faster to expand.
- `BYYEARDAY` accepts negative values (`-1` is the last day of the year), skips days the year does not have, and filters `HOURLY`/`MINUTELY`/`SECONDLY` occurrences by day of the year instead of by year.
- An occurrence that a rule gives more than once counts once for `COUNT`.
- **Breaking:** `getDurationFromInterval` returns the exact duration between two instants (a day is 24 hours) instead of counting calendar days in the timezone of the process.
