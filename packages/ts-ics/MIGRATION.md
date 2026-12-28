# Migrating from v2 to v3

v3 aims to follow [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) completely: every property keeps its parameters, properties that may occur more than once are arrays, and unknown content is kept, so a calendar can be parsed and generated again without losing anything. Most of the breaking changes come from that.

`ts-ics`, `@ts-ics/schema-zod` and `@ts-ics/migrate-data-to-v3` are released together and share a version. Update them together:

```sh
npm i ts-ics@3 @ts-ics/schema-zod@3
```

## Contents

- [Stored v2 data](#stored-v2-data)
- [Property values are objects](#property-values-are-objects)
- [Text properties](#text-properties)
- [Properties that may occur more than once](#properties-that-may-occur-more-than-once)
- [Attendees and organizers](#attendees-and-organizers)
- [Dates and timezones](#dates-and-timezones)
- [Required and optional properties](#required-and-optional-properties)
- [Alarms](#alarms)
- [Value types](#value-types)
- [Calendars](#calendars)
- [Timezones](#timezones)
- [Non-standard and unknown content](#non-standard-and-unknown-content)
- [Parsing](#parsing)
- [Removed and changed functions](#removed-and-changed-functions)
- [Imports](#imports)
- [@ts-ics/schema-zod](#ts-icsschema-zod)

## Stored v2 data

ICS strings need no migration: parse them with v3. Objects stored with the v2 types, e.g. in a database or as JSON, can be migrated with [`@ts-ics/migrate-data-to-v3`](https://github.com/Neuvernetzung/ts-ics/tree/master/packages/migrate-data-to-v3). It makes every change of this guide, and the migrated data generates the same calendar as v2 did, except where v2 broke RFC 5545.

```ts
import { migrateCalendarToV3, migrateEventToV3 } from "@ts-ics/migrate-data-to-v3";

const calendar = migrateCalendarToV3(storedV2Calendar);
const event = migrateEventToV3(storedV2Event, { timezones: calendar.timezones });
```

## Property values are objects

Every property may have parameters (RFC 5545 §3.2), so single values are objects now: `IcsProperty<T>` is `{ value, nonStandard?, iana? }`. (#199)

This affects `uid`, `url`, `class`, `status`, `sequence`, `geo`, `priority`, `timeTransparent` (event) and `percentComplete` (todo); the calendar `version`, `prodId` and `method`; the timezone `id` and `url`; the timezone prop `offsetFrom`, `offsetTo` and `start`; the alarm `action` and `repeat`.

```ts
// v2
const event = {
  uid: "123",
  sequence: 0,
  status: "CONFIRMED",
  // ...
};
event.uid; // "123"

// v3
const event: IcsEvent = {
  uid: { value: "123" },
  sequence: { value: 0 },
  status: { value: "CONFIRMED" },
  // ...
};
event.uid.value; // "123"
```

Dates (`start`, `end`, `stamp`, `created`, …), `recurrenceRule` and `duration` were objects already and stay so; they carry `nonStandard` and `iana` directly.

## Text properties

`summary`, `description`, `location` and the new `contacts` are `IcsText`: `{ value, altRep?, language?, nonStandard?, iana? }`. `descriptionAltRep` is removed, use `description.altRep`. (#199)

```ts
// v2
{ summary: "Meeting", description: "Plain text", descriptionAltRep: "https://example.com/agenda.html" }

// v3
{
  summary: { value: "Meeting" },
  description: { value: "Plain text", altRep: "https://example.com/agenda.html" },
}
```

## Properties that may occur more than once

Properties that RFC 5545 allows more than once are arrays, with one entry per line. v2 kept only the last line.

| v2 | v3 | |
| --- | --- | --- |
| `comment: string` | `comments: IcsText[]` | event, todo, journal, free/busy, timezone prop (#200) |
| journal `description: string` | `descriptions: IcsText[]` | events, todos and alarms keep `description` (#200) |
| `attach: string` | `attachments: IcsAttachment[]` | event, todo, journal, like alarms already had (#205) |
| `categories: string[]` | `categories: IcsCategories[]` | one entry per `CATEGORIES` line (#286) |
| timezone prop `name: string` | `names: IcsTimezoneName[]` | one entry per `TZNAME` (#286) |
| timezone prop `recurrenceDate: IcsDateObject` | `recurrenceDates: IcsProperty<Date>[]` | every `RDATE` value (#224) |

```ts
// v2
{
  comment: "First comment",
  attach: "https://example.com/file.pdf",
  categories: ["MEETING", "WORK"],
}

// v3
{
  comments: [{ value: "First comment" }, { value: "Second comment" }],
  attachments: [{ type: "uri", url: "https://example.com/file.pdf", formatType: "application/pdf" }],
  categories: [{ value: ["MEETING", "WORK"], language: "en" }],
}
```

To get all categories as one list, as in v2: `event.categories?.flatMap((c) => c.value)`.

New in v3, with the same shape: `recurrenceDates` (`RDATE` in events, todos and journals), `contacts`, `resources`, `relatedTo`, `requestStatuses`, `images` and `conferences`. These were dropped before. See the [README](https://github.com/Neuvernetzung/ts-ics#property-values-and-parameters).

## Attendees and organizers

CAL-ADDRESSes are complete URIs (RFC 5545 §3.3.3), so `email` is renamed to `uri` and keeps its scheme. The parser no longer removes `mailto:`. `sentBy`, `member`, `delegatedFrom` and the new `delegatedTo` are URIs too, and `member` and `delegatedFrom` are arrays. (#284, #292)

```ts
// v2
{
  email: "jane@example.com",
  sentBy: "assistant@example.com",
  member: "team@example.com",
  delegatedFrom: "john@example.com",
}

// v3
import { emailFromUri, mailtoUri } from "ts-ics";

{
  uri: mailtoUri("jane@example.com"), // "mailto:jane@example.com"
  sentBy: "mailto:assistant@example.com",
  member: ["mailto:team@example.com"],
  delegatedFrom: ["mailto:john@example.com"],
}

emailFromUri(attendee.uri); // "jane@example.com", or undefined for a URI that is not mailto:
```

The generator still prepends `mailto:` to a value without a scheme, now in lower case. Attendees and organizers have `language` (`LANGUAGE`); `role`, `partstat` and `cutype` accept any IANA or X- value and are upper-cased when parsing (#291).

## Dates and timezones

`IcsDateObject` is flat: `{ date, type?, timezone? }`. `date` is the UTC instant, `timezone` the `TZID`. `local` is removed; the generator computes the wall clock from `date`, so the two can no longer disagree. (#293)

```ts
// v2
{
  date: new Date("2025-04-14T06:30:00Z"),
  type: "DATE-TIME",
  local: {
    date: new Date("2025-04-14T08:30:00Z"),
    timezone: "Europe/Berlin",
    tzoffset: "+0200",
  },
}

// v3
{ date: new Date("2025-04-14T06:30:00Z"), type: "DATE-TIME", timezone: "Europe/Berlin" }
```

| v2 | v3 |
| --- | --- |
| `dateObject.local?.timezone` | `dateObject.timezone` |
| `dateObject.local?.date` | `getLocalDate(dateObject, timezones)` |
| `dateObject.local?.tzoffset` | `getLocalDate(dateObject, timezones)` minus `date` |
| RDATE period `end: { date, local? }` | `end: Date`, in the `timezone` of the period |
| `FLOATING_TZOFFSET` | removed |

To create a date object from a wall clock, use `getUtcDateFromLocal(wallClock, tzid, timezones)`; `getLocalDateFromUtc(date, tzid, timezones)` converts the other way.

Generated output changes in these cases:

- **Unknown `TZID`:** a `TZID` that resolves to neither a `VTIMEZONE` nor an IANA timezone is written in UTC (`20260615T120000Z`) instead of as a floating time. A `VTIMEZONE` `TZID` such as `W. Europe Standard Time` needs its timezone: `generateIcsCalendar` passes `calendar.timezones`, the component generators take a `timezones` option. With `onUnknownTimezone: "throw"`, generating throws instead.
- **`UNTIL`:** a `DATE-TIME` `UNTIL` is written from `date` in UTC (RFC 5545 §3.3.10). v2 wrote the wall clock with a `Z`.
- **`CREATED`, `LAST-MODIFIED`, `COMPLETED`:** always written in UTC, as RFC 5545 requires.
- **`DATE` values:** never get a `TZID`.

Parsing changes too: a wall clock is resolved with the offset in use at the resulting instant (times up to one offset after a DST transition were an hour off), and an unknown `TZID` never uses the timezone of the server.

## Required and optional properties

The types follow RFC 5545 §3.6.1 and §3.6.2. (#289)

- `IcsEvent.summary` is optional.
- An event may have neither `end` nor `duration`. `getEventEnd` then returns the start plus one day for a `DATE` start and the start itself for a `DATE-TIME` start.
- A todo may have `start` alone or `start` with `due`. `duration` still needs `start`, and `due` and `duration` still must not occur together.
- `IcsTodo` has `alarms` (#276).

## Alarms

`IcsAlarm` is a union by `action`, with the requirements of RFC 5545 §3.6.6, and `action` is required. (#290)

| Type | `action` | Requires |
| --- | --- | --- |
| `IcsAudioAlarm` | `AUDIO` | at most one `attachments` entry |
| `IcsDisplayAlarm` | `DISPLAY` | `description` |
| `IcsEmailAlarm` | `EMAIL` | `description`, `summary`, at least one `attendees` entry |
| `IcsCustomAlarm` | `NONE`, `PROCEDURE`, `X-…` | nothing |

`duration` and `repeat` must be set together or not at all.

```ts
// v2
{ trigger: { type: "relative", value: { before: true, minutes: 15 } }, description: "Reminder" }

// v3
{
  action: { value: "DISPLAY" },
  trigger: { type: "relative", value: { before: true, minutes: 15 } },
  description: { value: "Reminder" },
}
```

TypeScript does not narrow a union by `alarm.action.value`, so use `isIcsAlarmAction(alarm, "EMAIL")`.

Absolute triggers are written as `TRIGGER;VALUE=DATE-TIME:…Z`, so they are read back as absolute. Alarm `description` and `summary` are escaped as TEXT.

## Value types

Values have the type of RFC 5545 §3.3. (#291)

```ts
// v2
{ geo: "37.386013;-122.082932", priority: "1" }

// v3
{ geo: { value: { lat: 37.386013, lon: -122.082932 } }, priority: { value: 1 } }
```

`IcsClassType`, `IcsAttendeePartStatusType` and `FreeBusyType` accept any IANA or X- value besides the known ones. `recurrenceRule.byMonth` stays 0-based, like a JavaScript month.

## Calendars

- `name?: string` (`X-WR-CALNAME`) is replaced by `names?: IcsText[]` (`NAME`, RFC 7986). Without `NAME`, `X-WR-CALNAME` is read into `names`, and the first name is also written as `X-WR-CALNAME`. (#288)
- `calendarScale` (`CALSCALE`) and the RFC 7986 properties `descriptions`, `uid`, `lastModified`, `url`, `categories`, `refreshInterval`, `source`, `color` and `images` are new. (#287, #288)
- The type `IcsCalenderMethod` is renamed to `IcsCalendarMethod`. (#287)

```ts
// v2
{ version: "2.0", prodId: "-//Example//EN", name: "Holidays" }

// v3
{ version: { value: "2.0" }, prodId: { value: "-//Example//EN" }, names: [{ value: "Holidays" }] }
```

## Timezones

- `IcsTimezone.lastModified` is an `IcsDateObject` (`{ date }`) instead of a `Date`. (#327)
- `IcsTimezoneProp.start` is an `IcsProperty<Date>`: the onset moved to `start.value`. (#327)
- `start` and `recurrenceDates` are read and written as a local time in `TZOFFSETFROM` instead of `TZOFFSETTO` (RFC 5545 §3.6.5), so the parsed onset is the real transition instant: Europe/Berlin `DAYLIGHT` `DTSTART:19700329T020000` is `01:00Z`, not `00:00Z`. (#278)
- `name` → `names: IcsTimezoneName[]`, `comment` → `comments`, `recurrenceDate` → `recurrenceDates` (see above).

```ts
// v2
{
  type: "DAYLIGHT",
  start: new Date("1970-03-29T00:00:00Z"),
  offsetFrom: "+0100",
  offsetTo: "+0200",
  name: "CEST",
}

// v3
{
  type: "DAYLIGHT",
  start: { value: new Date("1970-03-29T01:00:00Z") },
  offsetFrom: { value: "+0100" },
  offsetTo: { value: "+0200" },
  names: [{ value: "CEST" }],
}
```

## Non-standard and unknown content

**X- properties are always kept.** Without a `nonStandard` option, v2 dropped them. v3 stores them in `nonStandard` under their camel-cased name as `IcsUnknownProperty[]` (`{ name, value, options? }`), with every occurrence and its parameters. (#285)

```ts
// X-WR-TIMEZONE:Europe/Berlin

// v2 (with a nonStandard option for it)
calendar.nonStandard?.wrTimezone; // "Europe/Berlin"

// v3 (without a nonStandard option)
calendar.nonStandard?.wrTimezone; // [{ name: "X-WR-TIMEZONE", value: "Europe/Berlin" }]
```

**`convert` of a `nonStandard` option** receives `{ line, lines }` instead of the line. `line` is the last occurrence, as before; `lines` every occurrence. `generate` may return `Line[]` to write one line per entry. (#322)

```ts
// v2
nonStandard: { isCustomer: { name: "X-IS-CUSTOMER", convert: (line) => line.value } }

// v3
nonStandard: { isCustomer: { name: "X-IS-CUSTOMER", convert: ({ line }) => line.value } }
```

**Unknown IANA content** is kept: every component has `iana` (IANA properties without a typed field, keyed by name) and `unknownComponents` (IANA and X- components without a converter, e.g. `VAVAILABILITY`). Parameters without a typed field are kept in `nonStandard` (X- parameters) and `iana` (all others) of their value. Properties that v3 types, such as `CONTACT`, `RELATED-TO`, `CONFERENCE` or `CALSCALE`, are not kept in `iana`. (#285, #287, #288)

**Null prototype:** `nonStandard` and `line.options` have a `null` prototype, so X- names such as `X-CONSTRUCTOR` cannot shadow `Object.prototype`. Use `Object.hasOwn(obj, key)` instead of `obj.hasOwnProperty(key)`.

## Parsing

- **Unbalanced `BEGIN`/`END`** (missing, unexpected or mismatched `END`) throws an `Error` with the line number. v2 parsed it leniently.
- Properties and components inside an unknown component (e.g. `BEGIN:X-FOO`) are no longer mixed into the parent component.
- `BEGIN:`/`END:` inside a property value no longer ends the component. (#305)
- Property, parameter and component names are case-insensitive and may contain digits.
- **`Line.options`** is `Record<string, string | string[]>` (`LineOptions`). A parameter with several values, or one that occurs more than once, is an array of unquoted, RFC 6868-decoded values. Use `getLineOptionValue` for a single string and `getLineOptionValues` for an array. (#284)
- Falsy values are kept: `SEQUENCE:0` is `{ value: 0 }` instead of `undefined`.
- Enumerated values (`CLASS`, `ROLE`, `PARTSTAT`, `CUTYPE`, `FBTYPE`, `ACTION`) are upper-cased.

## Removed and changed functions

| v2 | v3 |
| --- | --- |
| `generateIcsMail(email)` | `mailtoUri(email)` |
| `generateIcsMail(email, true)` | `generateIcsOptions` with `quoted: true` and the unquoted `mailtoUri(email)` |
| `skipFormatLines` option | removed; it had no effect, as every line is folded as it is generated |
| `generateIcsLocalDateTime(date, local)` | `generateIcsLocalDateTime(date, timezone, timezones?, options?)`, returns `{ value, tzid? }` |
| `convertIcsText(schema, line)` returns `string` | returns `IcsText` |
| `generateIcsText(key, value, options?)`, `generateIcsInteger(key, value)` | `generateIcsText(key, text)`, `generateIcsInteger(key, property)`: take the property object |
| `convertNonStandardValues` takes the X- values as strings | takes `IcsUnknownProperty[]`; only sets `nonStandard` if there is one |
| `createGetRegex`, `createReplaceRegex` | removed; use `parseIcsComponentTree` |
| `FLOATING_TZOFFSET`, `DateObjectTzProps` | removed |
| `IcsCalenderMethod` | `IcsCalendarMethod` |

New helpers: `getLocalDate`, `getUtcDateFromLocal`, `getLocalDateFromUtc`, `mailtoUri`, `emailFromUri`, `hasUriScheme`, `isIcsAlarmAction`, `getLineOptionValue`, `getLineOptionValues`, `parseIcsComponentTree`, `convertIcsProperty`, `generateIcsProperty` and converters and generators for every new value type. The component converters (`convertIcsCalendar`, `convertIcsEvent`, …) accept an `IcsComponentNode` besides a string.

## Imports

The packages declare their entry points in `exports`, so only the package root can be imported. Deep imports such as `ts-ics/dist/index.js` no longer resolve:

```ts
// v2
import { generateIcsEvent } from "ts-ics/dist/index.js";

// v3
import { generateIcsEvent } from "ts-ics";
```

CommonJS consumers get their own declarations (`index.d.cts`), so the types match under `moduleResolution: node16`/`nodenext`.

## @ts-ics/schema-zod

The schemas follow every type change above. Beyond that:

- `zIcsAttendee` and `zIcsOrganizer` validate `uri` with `zIcsCalAddressUri` (a URI with a scheme) instead of `z.email()`.
- `zIcsAlarm` validates by `action` and no longer defaults a missing `action` to `DISPLAY`. An event or todo with an invalid alarm fails validation.
- `zIcsDateObjectTzProps` is removed; `zIcsDateObject` validates `timezone: z.string().optional()`.
- `zIcsJournal` has no `completed`, `percentComplete` and `priority`, and `zIcsFreeBusy` no `class`. RFC 5545 does not allow them there, and zod strips them now.
- `zIcsDurationOrDue` no longer drops `start` from a todo without `duration`.
- New schemas for the new types, e.g. `zIcsProperty`, `zIcsText`, `zIcsCategories`, `zIcsGeo`, `zIcsPriority`, `zIcsAudioAlarm`, `zIcsDisplayAlarm`, `zIcsEmailAlarm`, `zIcsCustomAlarm`, `zIcsRecurrenceDate`, `zIcsImage`, `zIcsConference`, `zIcsUnknownProperty` and `zIcsUnknownComponent`.
