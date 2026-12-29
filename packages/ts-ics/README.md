# TS-ICS

[![ts-ics v3 by Neuvernetzung](https://raw.githubusercontent.com/Neuvernetzung/ts-ics/master/public/header.svg)](https://neuvernetzung.de/?utm_source=github&utm_campaign=ts-ics&utm_id=ts-ics)

[![NPM](https://nodei.co/npm/ts-ics.png)](https://nodei.co/npm/ts-ics/)

This library can parse and create Ics files and provides TypeScript types for easy handling and aims to be fully [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) compliant.

## Motivation

Many of the Ics libraries provide good functionality, but none of them are type safe. This library can parse Ics strings with any validator, thanks to [Standard-Schema](https://github.com/standard-schema/standard-schema).

## Installation

`npm i ts-ics`

### upgrading from v2

v3 has many breaking changes: properties are objects with their parameters, properties that may occur more than once are arrays, and dates no longer have `local`. See the [migration guide](https://github.com/Neuvernetzung/ts-ics/blob/master/packages/ts-ics/MIGRATION.md) for every change with before and after examples, and [`@ts-ics/migrate-data-to-v3`](#migrate-stored-v2-data) to migrate stored v2 objects.

## generate

### generateIcsCalendar

```ts
import { generateIcsCalendar, type IcsCalendar } from "ts-ics";

const calendar: IcsCalendar = {
  version: { value: "2.0" },
  prodId: { value: "-//Example Corp.//Example Calendar//EN" },
  names: [{ value: "Team" }],
  events: [event], // see generateIcsEvent
};

const icsCalendarString = generateIcsCalendar(calendar);
```

### generateIcsEvent

```ts
import { generateIcsEvent, mailtoUri, type IcsEvent } from "ts-ics";

const event: IcsEvent = {
  uid: { value: "19970610T172345Z-AF23B2@example.com" },
  stamp: { date: new Date() },
  start: { date: new Date("2026-06-15T08:00:00Z"), timezone: "Europe/Berlin" },
  duration: { hours: 1 },
  summary: { value: "Planning" },
  location: { value: "Room 1" },
  organizer: { uri: mailtoUri("jane@example.com"), name: "Jane" },
  attendees: [{ uri: "mailto:john@example.com", partstat: "NEEDS-ACTION", rsvp: true }],
  alarms: [
    {
      action: { value: "DISPLAY" },
      trigger: { type: "relative", value: { before: true, minutes: 15 } },
      description: { value: "Planning starts in 15 minutes" },
    },
  ],
};

const icsEventString = generateIcsEvent(event);
```

### generate non standard values

Non-standard values must be prefixed with `X-`. Unhandled non-standard values are written as follows:

- an `IcsUnknownProperty` (as returned by parsing) keeps its `name` and parameters,
- an array writes one line per entry,
- any other value is converted to a string and written under the key, prefixed and converted to upper case (`isCustomer` → `X-IS-CUSTOMER`).

```ts
type NonStandard = { isCustomer: string }

const calendar: IcsCalendar<NonStandard> = {
  nonStandard: { isCustomer: "yeah" },
  ...
};

const calendarString = generateIcsCalendar<NonStandard>(calendar, {
  nonStandard: {
    isCustomer: { name: "X-IS-CUSTOMER", generate: (v) => ({ value: v }) },
  },
});
```

`generate` may return an array to write one line per entry, e.g. for a property that occurs more than once:

```ts
generateIcsCalendar<{ tags: string[] }>(calendar, {
  nonStandard: {
    tags: { name: "X-TAG", generate: (tags) => tags.map((value) => ({ value })) },
  },
});
```

## parse

### IcsCalendar

#### without parsing

```ts
import { convertIcsCalendar, type IcsCalendar } from "ts-ics";

const calendar: IcsCalendar = convertIcsCalendar(undefined, icsCalendarString);
```

#### parse with zod

```ts
import { type IcsCalendar } from "ts-ics";
import { parseIcsCalendar } from "@ts-ics/schema-zod";

const calendarParsed: IcsCalendar = parseIcsCalendar(icsCalendarString);
```

#### provide your own validator

This library uses [Standard-Schema](https://github.com/standard-schema/standard-schema) under the hood, so every schema library that implements the spec can be used.

```ts
import { convertIcsCalendar, type IcsCalendar } from "ts-ics";
import { zIcsCalendar } from "@ts-ics/schema-zod";

const calendar: IcsCalendar = convertIcsCalendar(
  zIcsCalendar,
  icsCalendarString
);
```

### IcsEvent

#### without parsing

```ts
import { convertIcsEvent, type IcsEvent } from "ts-ics";

const event: IcsEvent = convertIcsEvent(undefined, icsEventString);
```

#### parse with zod

```ts
import { type IcsEvent } from "ts-ics";
import { parseIcsEvent } from "@ts-ics/schema-zod";

const eventParsed: IcsEvent = parseIcsEvent(icsEventString);
```

#### provide your own validator

This library uses [Standard-Schema](https://github.com/standard-schema/standard-schema) under the hood, so every schema library that implements the spec can be used.

```ts
import { convertIcsEvent, type IcsEvent } from "ts-ics";
import { zIcsEvent } from "@ts-ics/schema-zod";

const calendar: IcsEvent = convertIcsEvent(zIcsEvent, icsEventString);
```

### parse non standard values

Non-standard values must be prefixed with `X-`. Every X- property is kept, also without a `nonStandard` option. Unhandled ones are stored under their un-prefixed, camel-cased name as `IcsUnknownProperty[]` with every occurrence, its exact name and its parameters, so they are generated again unchanged:

```ts
// X-WR-TIMEZONE;X-FOO=bar:Europe/Berlin
calendar.nonStandard?.wrTimezone;
// [{ name: "X-WR-TIMEZONE", value: "Europe/Berlin", options: { "X-FOO": "bar" } }]
```

With a `nonStandard` option the value is converted and validated instead. `convert` receives `{ line, lines }`: `line` is the last occurrence, `lines` every occurrence in input order. `schema` validates the value returned by `convert`:

```ts
const calendarString = `...
  X-IS-CUSTOMER:yeah
  ...`;

const calendar = convertIcsCalendar(undefined, calendarString, {
  nonStandard: {
    isCustomer: {
      name: "X-IS-CUSTOMER",
      convert: ({ line }) => line.value,
      schema: z.string(), // optionally provide any validator
    },
  },
});
```

X- properties MAY occur more than once (RFC 5545 §3.6). Use `lines` to keep every occurrence:

```ts
// X-TAG:work
// X-TAG:urgent
const calendar = convertIcsCalendar(undefined, calendarString, {
  nonStandard: {
    tags: {
      name: "X-TAG",
      convert: ({ lines }) => lines.map((line) => line.value),
      schema: z.array(z.string()),
    },
  },
});

calendar.nonStandard?.tags; // ["work", "urgent"]
```

### property values and parameters

Every property allows parameters (RFC 5545 §3.2), so single values are objects: `{ value, nonStandard?, iana? }` (`IcsProperty<T>`), e.g. `uid`, `url`, `sequence`, `status`, `prodId` or `version`. The onset of a timezone sub-component is one too: `start.value` is the `DTSTART` resolved with `TZOFFSETFROM`. Dates such as `lastModified` are `IcsDateObject`s and keep their parameters the same way.

`COMMENT`, `DESCRIPTION`, `LOCATION` and `SUMMARY` are `IcsText`, which also has `altRep` (`ALTREP`, RFC 5545 §3.2.1) and `language` (`LANGUAGE`, RFC 5545 §3.2.10). `COMMENT` may occur more than once, so it is `comments: IcsText[]`; so is `DESCRIPTION` in a journal (`descriptions`, RFC 5545 §3.8.1.4, §3.8.1.5):

```ts
const event: IcsEvent = {
  uid: { value: "123" },
  stamp: { date: new Date() },
  start: { date: new Date() },
  duration: { hours: 1 },
  summary: { value: "Meeting", language: "en" },
  description: {
    value: "Plain text",
    altRep: "data:text/html,%3Cb%3EHTML%3C%2Fb%3E",
  },
};
// DESCRIPTION;ALTREP="data:text/html,%3Cb%3EHTML%3C%2Fb%3E":Plain text
```

`recurrenceRule` and `duration` stay objects and carry `nonStandard` and `iana` directly.

`CATEGORIES` and `TZNAME` may occur several times too, so they are arrays with one entry per line, each with its own `LANGUAGE` (RFC 5545 §3.2.10):

- `categories` (event, todo, journal): `IcsCategories[]`, one `CATEGORIES` line each: `{ value: string[], language? }` (RFC 5545 §3.8.1.2).
- `names` (timezone `STANDARD`/`DAYLIGHT`): `IcsTimezoneName[]`, one `TZNAME` each: `{ value, language? }` (RFC 5545 §3.8.3.2).

```ts
const event: IcsEvent = {
  // ...
  categories: [
    { value: ["MEETING", "WORK"], language: "en" },
    { value: ["BESPRECHUNG"], language: "de" },
  ],
};
// CATEGORIES;LANGUAGE=en:MEETING,WORK
// CATEGORIES;LANGUAGE=de:BESPRECHUNG
```

Further properties that may occur several times are arrays too (RFC 5545 §3.8.1.10, §3.8.4.2, §3.8.4.5, §3.8.8.3):

- `contacts` (event, todo, journal): `IcsText[]`, one `CONTACT` each, with `altRep` and `language`. A free/busy has at most one: `contact?: IcsText`.
- `resources` (event, todo): `IcsResources[]`, one `RESOURCES` line each: `{ value: string[], altRep?, language? }`.
- `relatedTo` (event, todo, journal): `IcsRelatedTo[]`, one `RELATED-TO` each: `{ value, relationType? }`. `relationType` is `RELTYPE` (`PARENT`, `CHILD`, `SIBLING` or any other type, upper-cased); missing means `PARENT`.
- `requestStatuses` (event, todo, journal, free/busy): `IcsRequestStatus[]`, one `REQUEST-STATUS` each: `{ value: { code, description, data? }, language? }`.

```ts
const todo: IcsTodo = {
  // ...
  relatedTo: [{ value: "parent@example.com" }, { value: "sibling@example.com", relationType: "SIBLING" }],
  requestStatuses: [{ value: { code: "3.1", description: "Invalid property value", data: "DTSTART:96-Apr-01" } }],
  resources: [{ value: ["EASEL", "PROJECTOR"] }],
};
// RELATED-TO:parent@example.com
// RELATED-TO;RELTYPE=SIBLING:sibling@example.com
// REQUEST-STATUS:3.1;Invalid property value;DTSTART:96-Apr-01
// RESOURCES:EASEL,PROJECTOR
```

A calendar has `calendarScale` (`CALSCALE`, RFC 5545 §3.7.1) and `method` (`METHOD`, RFC 5545 §3.7.2). `calendarMethods` lists the methods of RFC 5546 §1.4 (`PUBLISH`, `REQUEST`, `REPLY`, `ADD`, `CANCEL`, `REFRESH`, `COUNTER`, `DECLINECOUNTER`); other IANA and X- methods are kept as they are.

### value types

Values have the type of RFC 5545 §3.3:

- `geo`: `{ lat, lon }` in decimal degrees (`GEO`, RFC 5545 §3.8.1.6), written as `GEO:lat;lon`.
- `priority`: a number from `0` (undefined) and `1` (highest) to `9` (lowest) (`PRIORITY`, RFC 5545 §3.8.1.9).
- `recurrenceRule.byMonth` stays 0-based like a JavaScript month (`0` is January), so it works with `Date`. The generator and parser add and subtract 1.

Enumerated values list the values of the RFC and accept any other `iana-token` or `x-name` too. The parser upper-cases them, as they are case-insensitive:

- `class` (`CLASS`): `classTypes`, `PUBLIC`, `PRIVATE`, `CONFIDENTIAL`.
- Attendee `role` (`ROLE`): `attendeeRoleTypes`; `cutype` (`CUTYPE`): `attendeeCalendarUserTypes`; `partstat` (`PARTSTAT`): `attendeePartStatusTypes`, with the values for each component in `eventAttendeePartStatusTypes`, `todoAttendeePartStatusTypes` and `journalAttendeePartStatusTypes`.
- Free/busy `type` (`FBTYPE`): `freeBusyTypes`.
- Alarm `action` (`ACTION`), see [alarms](#alarms).

Attendees have `member`, `delegatedFrom` and `delegatedTo` as arrays of addresses, and attendees and organizers have `language` (`LANGUAGE`, the language of `name`).

```ts
const event: IcsEvent = {
  // ...
  geo: { value: { lat: 37.386013, lon: -122.082932 } },
  priority: { value: 1 },
  class: { value: "X-INTERNAL" },
  attendees: [
    { uri: "mailto:jane@example.com", name: "Jane", language: "de", role: "CHAIR", delegatedTo: ["mailto:john@example.com"] },
  ],
};
// GEO:37.386013;-122.082932
// PRIORITY:1
// CLASS:X-INTERNAL
// ATTENDEE;DELEGATED-TO="mailto:john@example.com";ROLE=CHAIR;CN=Jane;LANGUAGE=de:mailto:jane@example.com
```

### calendar user addresses

`uri` of attendees and organizers, `sentBy`, `member`, `delegatedFrom` and `delegatedTo` are CAL-ADDRESSes (RFC 5545 §3.3.3): complete URIs including their scheme, typed as `CalAddressUri`. Most are `mailto:` URIs, but `urn:uuid:`, `tel:` or `http:` are valid too. The parser keeps the value as it is; the generator only prepends `mailto:` to a value without a scheme.

```ts
const event: IcsEvent = {
  // ...
  organizer: { uri: mailtoUri("jane@example.com"), name: "Jane" },
  attendees: [{ uri: "urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6" }],
};
// ORGANIZER;CN=Jane:mailto:jane@example.com
// ATTENDEE:urn:uuid:f81d4fae-7dec-11d0-a765-00a0c91e6bf6

emailFromUri("mailto:jane@example.com"); // "jane@example.com"
```

### required and optional dates

An event needs `uid`, `stamp` and `start`. `summary` is optional. `end` (`DTEND`) and `duration` (`DURATION`) are optional too, but not both at once (RFC 5545 §3.6.1). `start` is always required, although RFC 5545 allows an event without `DTSTART` in a calendar with a `METHOD` (§3.8.2.4).

A todo needs `uid` and `stamp`. `start` and `due` are optional, `due` and `duration` are not allowed together, and `duration` needs `start` (RFC 5545 §3.6.2).

### alarms

`IcsAlarm` is a union by `action` (RFC 5545 §3.6.6). Every alarm needs `action` and `trigger`:

- `IcsAudioAlarm` (`AUDIO`): at most one entry in `attachments`, the sound to play.
- `IcsDisplayAlarm` (`DISPLAY`): `description`.
- `IcsEmailAlarm` (`EMAIL`): `description`, `summary` and at least one entry in `attendees`; any number of `attachments`.
- `IcsCustomAlarm`: any other action, `NONE` (RFC 9074), the deprecated `PROCEDURE` or an `X-` name, with no further requirements.

`duration` and `repeat` are optional, but if one is set, so must the other. The parser upper-cases `ACTION`. TypeScript does not narrow a union by `alarm.action.value`, so use `isIcsAlarmAction`:

```ts
if (isIcsAlarmAction(alarm, "EMAIL")) {
  alarm.attendees[0].uri; // IcsEmailAlarm
}
```

### RFC 7986 properties

Calendars, events, todos and journals support the properties of RFC 7986 §5:

- Calendar: `names` (`NAME`) and `descriptions` (`DESCRIPTION`), `IcsText[]` with one entry per language; `uid`, `lastModified` (always written in UTC), `url`, `categories`, `refreshInterval` (`REFRESH-INTERVAL`, an `IcsDuration`), `source`, `color` and `images`.
- Event, todo, journal: `color`, `images` and `conferences`.
- `images`: `IcsImage[]`, one `IMAGE` each: `{ type: "uri", url }` or `{ type: "binary", binary }` (BASE64), with `formatType`, `altRep` and `display` (`BADGE`, `GRAPHIC`, `FULLSIZE`, `THUMBNAIL` or any other type, upper-cased).
- `conferences`: `IcsConference[]`, one `CONFERENCE` each: `{ value, features?, label?, language? }`. `features` are upper-cased (`AUDIO`, `CHAT`, `FEED`, `MODERATOR`, `PHONE`, `SCREEN`, `VIDEO` or any other feature).

A calendar without `NAME` takes its name from `X-WR-CALNAME`. The generator writes the first name as `X-WR-CALNAME` too, for clients that do not know `NAME`.

```ts
const calendar: IcsCalendar = {
  // ...
  names: [{ value: "Holidays", language: "en" }],
  refreshInterval: { weeks: 1 },
  color: { value: "turquoise" },
  events: [
    {
      // ...
      conferences: [
        { value: "https://chat.example.com/audio?id=123456", features: ["AUDIO", "VIDEO"], label: "Join" },
      ],
    },
  ],
};
// NAME;LANGUAGE=en:Holidays
// X-WR-CALNAME:Holidays
// REFRESH-INTERVAL;VALUE=DURATION:P1W
// COLOR:turquoise
// ...
// CONFERENCE;VALUE=URI;FEATURE=AUDIO,VIDEO;LABEL=Join:https://chat.example.com/audio?id=123456
```

### unknown properties, components and parameters

Content without a typed field is kept, so a parsed calendar is generated again without losing anything (RFC 5545 §3.6, §3.8.8):

- `iana`: IANA properties without a typed field, keyed by name, e.g. `BUSYTYPE` or `STRUCTURED-DATA` (`Record<string, Line[]>`).
- `unknownComponents`: IANA and X- components without a converter, e.g. `VAVAILABILITY` or `X-FOO`, with all their properties and sub-components (`IcsUnknownComponent[]`).
- Every property value keeps parameters without a typed field in `nonStandard` (X- parameters) and `iana` (all others), keyed by their upper-case name.

```ts
// ATTENDEE;CN=Jane;X-NUM-GUESTS=0;SCHEDULE-AGENT=CLIENT:mailto:jane@example.com
event.attendees?.[0];
// { uri: "mailto:jane@example.com", name: "Jane", nonStandard: { "X-NUM-GUESTS": "0" }, iana: { "SCHEDULE-AGENT": "CLIENT" } }
```

## timezones

A date object holds the UTC instant in `date` and the `TZID` in `timezone`. The generator writes the wall clock of `date` in that timezone, so only `date` has to change to move an event. `getLocalDate` returns the wall clock, as the UTC fields of a `Date`.

```ts
import { getLocalDate } from "ts-ics";

// DTSTART;TZID=Europe/Berlin:20250414T083000
event.start; // { date: 2025-04-14T06:30:00.000Z, type: "DATE-TIME", timezone: "Europe/Berlin" }

getLocalDate(event.start, calendar.timezones); // 2025-04-14T08:30:00.000Z
```

A `TZID` of a `VTIMEZONE` needs that timezone in `timezones` when generating; `generateIcsCalendar` passes the timezones of the calendar. Without it, the time is written in UTC: the instant is kept, the `TZID` is lost. A wall clock that occurs twice is its first occurrence, one in a gap is read with the offset before the gap (RFC 5545 §3.3.5).

## unknown timezones

RFC 5545 requires a `VTIMEZONE` for every `TZID`. If a `TZID` matches neither a `VTIMEZONE` of the calendar nor an IANA timezone, `onUnknownTimezone` decides what happens. The result never depends on the timezone of the server.

- `"floating"` (default): parsing reads the wall clock as UTC into `date` and keeps the `TZID` in `timezone`. Generating writes `date` in UTC without the `TZID`, e.g. `TZID=Foo/Bar:20260615T120000` becomes `20260615T120000Z`.
- `"throw"`: parsing and generating throw an `Error`.

```ts
const calendar = convertIcsCalendar(undefined, calendarString, {
  onUnknownTimezone: "throw",
});

const icsString = generateIcsCalendar(calendar, { onUnknownTimezone: "throw" });
```

## utils

### getEventEnd

Returns `end`, or `start` plus `duration`. Without either, an event with a `DATE` start lasts one day and an event with a `DATE-TIME` start ends at its start (RFC 5545 §3.6.1).

```ts
import { getEventEnd } from "ts-ics";

getEventEnd(event); // Date
```

### mailtoUri and emailFromUri

`mailtoUri` turns an email address into a `mailto:` URI and returns a value with a URI scheme unchanged. `emailFromUri` returns the address of a `mailto:` URI (scheme case-insensitive) and `undefined` for any other URI.

```ts
import { emailFromUri, mailtoUri } from "ts-ics";

mailtoUri("jane@example.com"); // "mailto:jane@example.com"
emailFromUri("MAILTO:jane@example.com"); // "jane@example.com"
emailFromUri("urn:uuid:123"); // undefined
```

### extendByRecurrenceRule

```ts
import { convertIcsRecurrenceRule, extendByRecurrenceRule } from "ts-ics";
import { addDays } from "date-fns";

const start = new Date(Date.UTC(2023, 9, 5));
const ruleString = "FREQ=DAILY;BYMINUTE=15,16,17,18,19;BYSECOND=0,20,40";

const rule = convertIcsRecurrenceRule(undefined, { value: ruleString });

const dates = extendByRecurrenceRule(rule, {
  start,
  end: addDays(start, 1),
});
```

The rule is expanded on the UTC fields of `start`, so the result does not depend on the timezone of the process. For a DTSTART with `TZID`, pass `timezone` (and the `VTIMEZONE`s of the calendar as `timezones`): the occurrences then keep the wall clock of DTSTART in that timezone across DST changes (RFC 5545 §3.3.10), and a wall clock in a gap or overlap is resolved like any DATE-TIME with `TZID` (§3.3.5).

```ts
const event = calendar.events[0];

const dates = extendByRecurrenceRule(event.recurrenceRule, {
  start: event.start.date,
  timezone: event.start.timezone,
  timezones: calendar.timezones,
});
```

## migrate stored v2 data

Objects stored with the v2 types (e.g. in a database) can be migrated to the v3 types with [`@ts-ics/migrate-data-to-v3`](https://github.com/Neuvernetzung/ts-ics/tree/master/packages/migrate-data-to-v3).

```ts
import { migrateCalendarToV3 } from "@ts-ics/migrate-data-to-v3";

const calendar = migrateCalendarToV3(storedV2Calendar);
```

## License

MIT - [License](https://github.com/Neuvernetzung/ts-ics/blob/master/LICENSE)

## Thanks

Thanks to [iCalendar.org](https://icalendar.org/) for the ics documentation and the many examples which are used for testing purposes.
