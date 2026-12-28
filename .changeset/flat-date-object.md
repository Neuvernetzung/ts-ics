---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Flatten `IcsDateObject`: the `TZID` is `timezone`, the wall clock is derived from `date`. #293

- **Breaking:** `IcsDateObject.local` (`{ date, timezone, tzoffset }`) and the type `DateObjectTzProps` are removed. A date object is `{ date, type?, timezone? }`: `date` is the UTC instant, `timezone` the `TZID`. The generator writes the wall clock of `date` in `timezone`, so `date` and the wall clock can no longer disagree.
- **Breaking:** the explicit end of an RDATE `PERIOD` is a `Date` (`end: Date` instead of `end: { date, local? }`); start and end share the `timezone` of the period.
- **Breaking:** a `TZID` that resolves to neither a `VTIMEZONE` nor an IANA timezone is written in UTC when generating (`20260615T120000Z` instead of the floating `20260615T120000`). Parsing reads its wall clock as UTC as before (#275). A date object cannot tell such a wall clock from an instant, and writing an instant as a wall clock shifted it by the offset, e.g. a `VTIMEZONE` `TZID` such as `W. Europe Standard Time` generated without `timezones`. With `onUnknownTimezone: "throw"` generating still throws.
- New `getLocalDate(dateObject, timezones?)` returns the wall clock as the UTC fields of a `Date` (`undefined` for a `timezone` that does not resolve), `getUtcDateFromLocal(local, tzid, timezones?)` and `getLocalDateFromUtc(date, tzid, timezones?)` convert between both.
- A `TZID` wall clock is now resolved with the offset in use at the resulting instant. Times up to one offset after a transition (e.g. `TZID=Europe/Berlin:20261025T013000`) were an hour off. A wall clock that occurs twice is its first occurrence, one in a gap is read with the offset before the gap (RFC 5545 §3.3.5).
- **Breaking:** a `DATE-TIME` `UNTIL` is written from `date` in UTC, as RFC 5545 §3.3.10 requires; before, the wall clock of a date object with a timezone was written with a `Z`, so generated `UNTIL` values change.
- **Breaking:** `generateIcsLocalDateTime(date, timezone, timezones?, options?)` takes the UTC instant and the timezone instead of `local`, and returns `{ value, tzid? }` instead of a string; for a timezone that does not resolve, `tzid` is left out and `value` is in UTC.
- **Breaking:** `FLOATING_TZOFFSET` is removed.
- **Breaking:** `@ts-ics/schema-zod` drops `zIcsDateObjectTzProps`; `zIcsDateObject` validates `timezone: z.string().optional()`.

Migration: `{ date, local: { date: wallClock, timezone, tzoffset } }` → `{ date, timezone }`, `dateObject.local?.timezone` → `dateObject.timezone`, `dateObject.local?.date` → `getLocalDate(dateObject, timezones)`, `period.end.date` → `period.end`, `generateIcsLocalDateTime(local, timezones, options)` → `generateIcsLocalDateTime(date, timezone, timezones, options).value`, `local.tzoffset` / `FLOATING_TZOFFSET` → `getLocalDate(dateObject, timezones)` minus `date`.
