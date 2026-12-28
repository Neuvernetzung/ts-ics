---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Support `RDATE` in `VEVENT`, `VTODO` and `VJOURNAL`, and keep every `RDATE` of `STANDARD`/`DAYLIGHT` (RFC 5545 §3.8.5.2). #224

- New `recurrenceDates?: IcsRecurrenceDate[]` on `IcsEvent`, `IcsTodo` and `IcsJournal`. Every `RDATE` line and every value of its comma-separated list is kept, with the parameters of its line. A value is an `IcsDateObject` (`DATE` or `DATE-TIME`) or, with `VALUE=PERIOD`, an `IcsRecurrenceDatePeriod`: `{ type: "PERIOD", date, timezone?, end? | duration? }`, where `date`/`timezone` are the start.
- New `convertIcsRecurrenceDates` and `generateIcsRecurrenceDate`. Each value is generated as its own `RDATE` line.
- **Breaking:** `recurrenceDate?: IcsDateObject` on `IcsTimezoneProp` is replaced by `recurrenceDates?: IcsProperty<Date>[]`. It kept only the last `RDATE` line and only the first value of its list, and read it as UTC; now every value is kept and, like `DTSTART`, read and written as a local time in `TZOFFSETFROM` (RFC 5545 §3.6.5).
- Timezone offsets use every `RDATE` onset of a `STANDARD`/`DAYLIGHT`, also together with an `RRULE`.
- `@ts-ics/schema-zod`: new `zIcsRecurrenceDate`, `zIcsRecurrenceDatePeriod`, `zIcsRecurrenceDates` and `parseIcsRecurrenceDates`; event, todo and journal validate `recurrenceDates`, timezone props validate `recurrenceDates` instead of `recurrenceDate`.
