---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Flatten `IcsDateObject`: the `TZID` is `timezone`, the wall clock is derived from `date`. #293

- **Breaking:** `IcsDateObject.local` (`{ date, timezone, tzoffset }`) and the type `DateObjectTzProps` are removed. A date object is `{ date, type?, timezone?, floating? }`: `date` is the UTC instant, `timezone` the `TZID`. The generator writes the wall clock of `date` in `timezone`, so `date` and the wall clock can no longer disagree.
- A `TZID` that resolves to neither a `VTIMEZONE` nor an IANA timezone is parsed as before as a floating time (#275), now marked with `floating: true`: only then `date` holds the wall clock as UTC fields. Generating writes it without `TZID`, or with it once the `TZID` resolves.
- **Breaking:** a date object without `floating` whose `timezone` does not resolve when generating, e.g. a `VTIMEZONE` `TZID` generated without `timezones`, is written in UTC with `Z`, keeping its instant; before, its stored wall clock was written as a floating time. With `onUnknownTimezone: "throw"` generating throws.
- **Breaking:** the explicit end of an RDATE `PERIOD` is a `Date` (`end: Date` instead of `end: { date, local? }`); start and end share the `timezone` of the period.
- New `getLocalDate(dateObject, timezones?)` returns the wall clock as the UTC fields of a `Date` (for a `floating` one `date` itself, for an unresolvable `timezone` `undefined`), `getUtcDateFromLocal(local, tzid, timezones?)` and `getLocalDateFromUtc(date, tzid, timezones?)` convert between both.
- A `TZID` wall clock is now resolved with the offset in use at the resulting instant. Times up to one offset after a transition (e.g. `TZID=Europe/Berlin:20261025T013000`) were an hour off. A wall clock that occurs twice is its first occurrence, one in a gap is read with the offset before the gap (RFC 5545 §3.3.5).
- **Breaking:** a `DATE-TIME` `UNTIL` is written from `date` in UTC, as RFC 5545 §3.3.10 requires; before, the wall clock of a date object with a timezone was written with a `Z`, so generated `UNTIL` values change.
- **Breaking:** `generateIcsLocalDateTime(date, timezone, options?)` takes the date and the timezone instead of `local`, and `timezones`, `onUnknownTimezone` and `floating` in `options`; it returns `{ value, tzid? }` instead of a string, `tzid` is left out for a timezone that does not resolve.
- **Breaking:** `FLOATING_TZOFFSET` is removed.
- **Breaking:** `@ts-ics/schema-zod` drops `zIcsDateObjectTzProps`; `zIcsDateObject` validates `timezone: z.string().optional()` and `floating: z.literal(true).optional()`.

Migration: `{ date, local: { date: wallClock, timezone, tzoffset } }` → `{ date, timezone }` (with `tzoffset: "+0000"` of an unresolvable `TZID`: `{ date: wallClock, timezone, floating: true }`), `dateObject.local?.timezone` → `dateObject.timezone`, `dateObject.local?.date` → `getLocalDate(dateObject, timezones)`, `period.end.date` → `period.end`, `generateIcsLocalDateTime(local, timezones, options)` → `generateIcsLocalDateTime(date, timezone, { timezones, ...options }).value`, `local.tzoffset` / `FLOATING_TZOFFSET` → `getLocalDate(dateObject, timezones)` minus `date`.
