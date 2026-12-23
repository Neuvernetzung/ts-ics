---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Support the properties of RFC 7986 §5 on calendars, events, todos and journals. #288

- Calendar: `names` (`NAME`) and `descriptions` (`DESCRIPTION`) as `IcsText[]`, one entry per language; `uid`, `lastModified` (always written in UTC), `url`, `categories`, `refreshInterval` (`REFRESH-INTERVAL`, written with `VALUE=DURATION`), `source`, `color` and `images`.
- Event, todo, journal: `color`, `images` and `conferences`.
- New `IcsImage` (`IMAGE`): `{ type: "uri", url }` or `{ type: "binary", binary }`, with `formatType`, `altRep` and `display`. New `imageDisplayTypes`.
- New `IcsConference` (`CONFERENCE`): `{ value, features?, label?, language? }`. New `conferenceFeatures`.
- New `convertIcsImage`, `generateIcsImage`, `convertIcsConference` and `generateIcsConference`.
- **Breaking:** the calendar `name?: IcsProperty<string>` (`X-WR-CALNAME`) is replaced by `names?: IcsText[]` (`NAME`). Without a `NAME`, `X-WR-CALNAME` is read into `names`. The generator writes the first name as `X-WR-CALNAME` too.
- **Breaking:** these properties were kept in `iana` before and are typed fields now.
- Properties are now always generated before the sub-components of their component (RFC 5545 §3.4, §3.6). Before, properties stored as arrays (e.g. `categories`), `nonStandard` and `iana` were written after `VALARM`s.
- `@ts-ics/schema-zod`: new `zIcsImage` and `zIcsConference`; schemas follow the new shapes.
