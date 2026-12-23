---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep the other parameters of `LAST-MODIFIED` in `VTIMEZONE` and of `DTSTART` in `STANDARD`/`DAYLIGHT`, so X- and IANA parameters on these lines round trip (RFC 5545 §3.8.7.3, §3.8.2.4). #327

- **Breaking:** `IcsTimezone.lastModified` is an `IcsDateObject` (`{ date, nonStandard?, iana? }`) instead of a `Date`, like `lastModified` of events, todos and journals. It is always generated in UTC.
- **Breaking:** `IcsTimezoneProp.start` is an `IcsProperty<Date>` (`{ value, nonStandard?, iana? }`) instead of a `Date`. The onset is unchanged, it moved to `start.value`. `TZID` and `VALUE` are not kept, because `DTSTART` must be a local `DATE-TIME` here (RFC 5545 §3.6.5).
- `@ts-ics/schema-zod`: `zIcsTimezone` and `zIcsTimezoneProp` follow the new shapes.
