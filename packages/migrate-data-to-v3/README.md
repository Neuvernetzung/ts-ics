# @ts-ics/migrate-data-to-v3

Migrates objects stored with the ts-ics v2 types (e.g. in a database or as JSON) to the ts-ics v3 types. The functions are pure and typed: they take the v2 types and return the v3 types.

You do not need this package for ICS strings: parse those with ts-ics v3 directly.

## Installation

`npm i @ts-ics/migrate-data-to-v3`

## Usage

```ts
import { migrateCalendarToV3 } from "@ts-ics/migrate-data-to-v3";
import { generateIcsCalendar } from "ts-ics";

const calendar = migrateCalendarToV3(storedV2Calendar);

const icsCalendar = generateIcsCalendar(calendar);
```

Every component has its own function: `migrateEventToV3`, `migrateTodoToV3`, `migrateJournalToV3`, `migrateFreeBusyToV3`, `migrateAlarmToV3`, `migrateTimezoneToV3` and `migrateTimezonePropToV3`.

A date with a `TZID` is resolved against the timezones of the calendar. When you migrate a single component, pass the timezones it refers to, migrated to v3 first. IANA timezones like `Europe/Berlin` are resolved without them.

```ts
const timezones = storedTimezones.map(migrateTimezoneToV3);

const event = migrateEventToV3(storedV2Event, { timezones });
```

The v2 input types are exported as `V2IcsCalendar`, `V2IcsEvent` and so on.

## What changes

| v2 | v3 |
| --- | --- |
| `description: string` + `descriptionAltRep` | `description: { value, altRep }` |
| `summary`, `location`: `string` | `{ value }` |
| `comment: string` | `comments: [{ value }]` |
| journal `description` | `descriptions: [{ value }]` |
| `attach: string` | `attachments: [{ type: "uri", url }]` |
| `categories: string[]` | `categories: [{ value: string[] }]` |
| `geo: "lat;lon"` | `geo: { value: { lat, lon } }` |
| `priority: string` | `priority: { value: number }` |
| `uid`, `url`, `class`, `status`, `sequence`, `timeTransparent`, `percentComplete`, alarm `action` and `repeat`, calendar `version`, `prodId` and `method` | `{ value }` |
| attendee/organizer `email` | `uri` with `mailto:` |
| `member`, `delegatedFrom`: `string` | `mailto:` URI arrays |
| `sentBy` | `mailto:` URI |
| date `local: { date, timezone, tzoffset }` | `timezone` |
| calendar `name` (X-WR-CALNAME) | `names: [{ value }]` (NAME, RFC 7986) |
| timezone `id`, `url` | `{ value }` |
| timezone `lastModified: Date` | `{ date }` |
| timezone prop `start: Date`, `offsetFrom`, `offsetTo` | `{ value }` |
| timezone prop `name`, `comment` | `names: [{ value }]`, `comments: [{ value }]` |
| timezone prop `recurrenceDate` | `recurrenceDates: [{ value }]` |

The migrated data generates the same ICS as v2 did, with these exceptions, where v2 did not follow RFC 5545:

- **Dates with a `TZID`:** v2 wrote the wall clock `local.date`, so the v3 instant `date` is taken from `local.date` in `local.timezone`. If the timezone resolves to neither a VTIMEZONE nor an IANA timezone, `date` is kept, as v2 then wrote `date` in UTC.
- **`created`, `lastModified`, `completed`:** v2 wrote these with a `TZID`, v3 writes the same instant in UTC.
- **Absolute alarm triggers:** v2 wrote them without `VALUE=DATE-TIME`, so they were read as a duration. v3 writes them correctly.
- **Alarms without `action`:** ACTION is required in v3. A missing one becomes `DISPLAY`, the default of the v2 `zIcsAlarm` schema. Alarms that lack a property their action requires (e.g. a DISPLAY alarm without `description`) are migrated as they are and fail validation with `@ts-ics/schema-zod`.
- **Timezone sub-components:** v2 wrote `start` in TZOFFSETTO, v3 writes it in TZOFFSETFROM (RFC 5545 §3.6.5). `start` and `recurrenceDate` are moved so the written wall clock stays the same.
- **`mailto:`** is written in lower case.

An empty `geo` or `priority` (`""`, which v2 wrote as an empty `GEO:`/`PRIORITY:` line) is omitted, as v3 does not write empty values. Any other `geo` that is not two numbers and `priority` that is not an integer throw an `Error`, as v3 has no place for them.

A DATE-TIME `until` in a recurrence rule keeps what v2 wrote: v2 wrote `local.date` as UTC (with `Z`), so the migrated `until` is that value. This is the instant every calendar generated with v2 has used, even where it differs from the wall clock the user meant by the UTC offset of `local.timezone`.

## License

MIT
