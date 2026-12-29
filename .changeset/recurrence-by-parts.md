---
"ts-ics": major
---

`extendByRecurrenceRule` follows RFC 5545 §3.3.10 for days that do not exist and for several `BY*` parts (#348).

- **Breaking:** Days that do not exist are skipped and not counted for `COUNT`, instead of being moved to the end of the month. `FREQ=MONTHLY` from January 31 continues on March 31, not on February 28 and then on every 28th. The same applies to `FREQ=YEARLY` from February 29 and to the months of `BYMONTH`.
- `BYWEEKNO` counts from the first week with at least four days in the year, respects `WKST`, resolves negative values from the end of the year, and skips week 53 in years without it.
- `BYMONTHDAY` with `YEARLY` and without `BYMONTH` applies to every month instead of only the month of `start`.
- `BYMONTH` limits the days of `BYYEARDAY` and `BYWEEKNO`, and with `WEEKLY` it is checked on each day of a week that spans two months.
- `BYWEEKNO`, `BYYEARDAY` and `BYMONTHDAY` limit each other with `YEARLY`, instead of the last one replacing the others.
