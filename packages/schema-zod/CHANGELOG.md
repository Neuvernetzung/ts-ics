# @ts-ics/schema-zod

## 3.0.0

### Major Changes

- 9537589: `IcsAlarm` is a union by ACTION, with the requirements of RFC 5545 §3.6.6. #290
  
  - **Breaking:** `IcsAlarm` is `IcsAudioAlarm | IcsDisplayAlarm | IcsEmailAlarm | IcsCustomAlarm`, and `action` is required.
    - AUDIO: at most one `attachments` entry; no `description`, `summary` or `attendees`.
    - DISPLAY: `description` is required; no `summary`, `attendees` or `attachments`.
    - EMAIL: `description`, `summary` and at least one `attendees` entry are required.
    - Other actions: `NONE` (RFC 9074), `PROCEDURE` or an `X-` name, with every property optional.
  - **Breaking:** `duration` and `repeat` must be set together or not at all (`IcsAlarmRepeat`).
  - The parser upper-cases ACTION values, as they are case-insensitive.
  - New `isIcsAlarmAction(alarm, action)` narrows an alarm, as TypeScript does not narrow by `alarm.action.value`.
  - `@ts-ics/schema-zod`: `zIcsAlarm` validates by ACTION and no longer defaults a missing `action` to `DISPLAY`. New `zIcsAudioAlarm`, `zIcsDisplayAlarm`, `zIcsEmailAlarm`, `zIcsCustomAlarm` and `zIcsAlarmRepeat`. An event or todo with an invalid alarm no longer passes validation.
- ab772af: CAL-ADDRESSes are complete URIs (RFC 5545 §3.3.3). #292
  
  - **Breaking:** `IcsAttendee.email` and `IcsOrganizer.email` are renamed to `uri` and hold the complete URI including its scheme, e.g. `"mailto:jane@example.com"` or `"urn:uuid:…"`. `sentBy`, `member`, `delegatedFrom` and `delegatedTo` are complete URIs too. All of them are typed as `CalAddressUri` (`` `${string}:${string}` ``).
  - **Breaking:** the parser no longer removes the `mailto:` scheme. The generator writes URIs unchanged and only prepends `mailto:` (lower-case, before `MAILTO:`) to a value without a scheme.
  - New `mailtoUri(email)` (`"a@b.de"` → `"mailto:a@b.de"`, a value with a scheme is returned unchanged), `emailFromUri(uri)` (the address of a `mailto:` URI, otherwise `undefined`) and `hasUriScheme(value)`.
  - `generateIcsMail` is deprecated, use `mailtoUri`.
  - **Breaking:** `@ts-ics/schema-zod` validates these fields with the new `zIcsCalAddressUri` (a URI with a scheme) instead of `z.email()`.
  
  Migration: `{ email: "a@b.de" }` → `{ uri: mailtoUri("a@b.de") }`, and `attendee.email` → `emailFromUri(attendee.uri)`.
- 1db70f2: Keep unknown IANA/X- properties, components and parameters, so calendars round trip without loss (RFC 5545 §3.2, §3.6, §3.8.8). #285
  
  - **Breaking:** X- properties are always kept in `nonStandard`, also without a `nonStandard` option. Without an option for them, they are stored as `IcsUnknownProperty[]` (`{ name, value, options? }`) under their camel-cased name, with every occurrence and its parameters. Before, they were a string, only the last occurrence was kept, and they were dropped entirely without the `nonStandard` option.
  - **Breaking:** `convertNonStandardValues` takes the X- properties as `IcsUnknownProperty[]` and only sets `nonStandard` if there is at least one.
  - X- properties with a typed field (e.g. `X-WR-CALNAME` → `name`) are no longer duplicated into `nonStandard`.
  - New `iana` field on every component: IANA properties without a typed field (e.g. `CALSCALE`, `CONFERENCE`, `RELATED-TO`), keyed by name, every occurrence kept.
  - New `unknownComponents` field on every component: IANA and X- components without a converter (e.g. `VAVAILABILITY`, `X-FOO`), with all properties and sub-components.
  - Attendee, organizer, attachment, trigger, date objects, recurrence ID and free/busy time carry parameters without a typed field in `nonStandard` (X- parameters) and `iana` (other parameters).
  - The generator writes all of it back. Unhandled `nonStandard` values may be an `IcsUnknownProperty`, an array, or any value written as a string (as before).
  - `@ts-ics/schema-zod`: the schemas accept the new fields, so validation keeps them. New `zIcsLine`, `zIcsLineOptions`, `zIcsUnknownProperty`, `zIcsUnknownComponent`.
- 5bf35bb: Parse property parameters with a quote-aware model (RFC 5545 3.2, RFC 6868). #284
  
  - **Breaking:** `Line.options` is now `Record<string, string | string[]>` (`LineOptions`). A parameter with several values (`MEMBER="mailto:a@x.de","mailto:b@x.de"`) or one that occurs more than once is an array; each value is unquoted and RFC 6868-decoded on its own. Before, the values were glued together (`a@x.de","b@x.de`) and a repeated parameter overwrote the first one.
  - Unknown IANA and X- parameters are kept in `Line.options`, so custom `nonStandard` converters can read them.
  - New helpers `getLineOptionValue` (single value, joined with `,` if the input had several) and `getLineOptionValues` (always an array).
  - **Breaking:** attendee `member` and `delegatedFrom` are now `string[]`; `delegatedTo` (DELEGATED-TO, RFC 5545 3.2.5) is new. All three are generated as a comma-separated list of quoted CAL-ADDRESSes.
  - `generateIcsOptions` accepts an array as `value` and writes it as a comma-separated list.
- 23c25f9: Keep every `ATTACH` of an event, todo and journal, with its parameters (RFC 5545 §3.8.1.1). #205
  
  - **Breaking:** `attach` is replaced by `attachments?: IcsAttachment[]` on `IcsEvent`, `IcsTodo` and `IcsJournal`, like on `IcsAlarm`. `attach` only kept the value of the last `ATTACH` line and is no longer parsed or generated.
  - A binary attachment keeps `FMTTYPE` as `formatType`; it was dropped before.
  - `@ts-ics/schema-zod`: event, todo and journal schemas validate `attachments` with `zIcsAttachment`, which now accepts `formatType` on binary attachments.
- d5e607f: Keep every `COMMENT`, and every `DESCRIPTION` of a journal (RFC 5545 §3.8.1.4, §3.8.1.5). #200
  
  - **Breaking:** `comment` is replaced by `comments: IcsText[]` in events, todos, journals, free/busy and timezone props (`STANDARD`, `DAYLIGHT`). Each `COMMENT` line becomes one entry.
  - **Breaking:** in journals `description` is replaced by `descriptions: IcsText[]`. Events, todos and alarms keep a single `description`.
  - `@ts-ics/schema-zod`: schemas follow the new shapes.
- 6b9c1f4: Keep every `CATEGORIES` line, and every `TZNAME` line in `STANDARD`/`DAYLIGHT`, each with its own `LANGUAGE` (RFC 5545 §3.8.1.2, §3.8.3.2). #286
  
  - **Breaking:** `categories` (event, todo, journal) is `IcsCategories[]`: one entry per `CATEGORIES` line, `{ value: string[], language?, nonStandard?, iana? }`. Lines are no longer merged into one `string[]`, and each is written as its own line.
  - **Breaking:** the timezone prop `name?: string` is now `names?: IcsTimezoneName[]` (`{ value, language?, nonStandard?, iana? }`). `TZNAME` values are now escaped and unescaped as TEXT.
  - New `convertIcsTimezoneName` and `generateIcsTimezoneName`; `convertIcsCategories` returns one `IcsCategories` per line and `generateIcsCategories` takes one.
  - `@ts-ics/schema-zod`: new `zIcsCategories` and `zIcsTimezoneName`; the schemas follow the new shapes.
- 42d6684: Fix the required and optional properties of VEVENT and VTODO (RFC 5545 §3.6.1, §3.6.2). #289
  
  - **Breaking:** `IcsEvent.summary` is optional.
  - **Breaking:** `IcsEvent` may have neither `end` nor `duration`; they still must not occur together. `getEventEnd` then returns the start plus one day for a `DATE` start, and the start itself for a `DATE-TIME` start.
  - **Breaking:** `IcsTodo` may have `start` alone or `start` with `due`. `due` and `duration` still must not occur together, and `duration` needs `start`.
  - `IcsEvent.start` stays required. RFC 5545 only requires `DTSTART` in a calendar without `METHOD`, but nearly every event has a start.
  - `@ts-ics/schema-zod`: `zIcsEvent`, `zIcsDurationOrEnd` and `zIcsDurationOrDue` follow the new types. Before, `zIcsDurationOrDue` dropped `start` from a todo without `duration`.
- fcdd88e: Build with Rslib and TypeScript 7 and declare the entry points in `exports`.
  
  - **Breaking:** the packages have an `exports` map, so only the package root (and `package.json`) can be imported. Deep imports such as `ts-ics/dist/index.js` no longer resolve.
  - CommonJS consumers get their own declarations (`index.d.cts`), so the types match the module format under `moduleResolution: node16`/`nodenext`.
  - Declarations are no longer bundled into one file but emitted per module.
- ca6586f: Keep the parameters of every property: text properties get `ALTREP` and `LANGUAGE`, all other single values become objects (RFC 5545 §3.2, §3.8.1). #199
  
  - **Breaking:** `summary`, `description`, `location` and `comment` (every component) are `IcsText`: `{ value, altRep?, language?, nonStandard?, iana? }`.
  - **Breaking:** `descriptionAltRep` is removed. Use `description.altRep`.
  - **Breaking:** the other single values are `IcsProperty<T>`: `{ value, nonStandard?, iana? }`. Calendar: `version`, `prodId`, `method`, `name`. Event, todo, journal: `uid`, `url`, `geo`, `priority`, `class`, `status`, `sequence`, plus `timeTransparent` (event) and `percentComplete` (todo). Free/busy: `uid`, `url`. Timezone: `id`, `url`. Timezone prop: `offsetFrom`, `offsetTo`. Alarm: `action`, `repeat`.
  - `recurrenceRule` and the `duration` property carry `nonStandard` and `iana` themselves. `IcsDuration` is unchanged, so a relative trigger has no parameter fields; the property type is `IcsDurationProperty`.
  - **Breaking:** `convertIcsText` returns `IcsText`, `generateIcsText` and `generateIcsInteger` take the property object.
  - New `convertIcsProperty` and `generateIcsProperty` helpers.
  - `TZNAME` stays a string for now (#286). `ATTACH` is handled in #205.
  - `@ts-ics/schema-zod`: schemas follow the new shapes. New `zIcsProperty`, `zIcsText` and `zIcsDurationProperty`.
- 60d7d98: Support `RDATE` in `VEVENT`, `VTODO` and `VJOURNAL`, and keep every `RDATE` of `STANDARD`/`DAYLIGHT` (RFC 5545 §3.8.5.2). #224
  
  - New `recurrenceDates?: IcsRecurrenceDate[]` on `IcsEvent`, `IcsTodo` and `IcsJournal`. Every `RDATE` line and every value of its comma-separated list is kept, with the parameters of its line. A value is an `IcsDateObject` (`DATE` or `DATE-TIME`) or, with `VALUE=PERIOD`, an `IcsRecurrenceDatePeriod`: `{ type: "PERIOD", date, local?, end? | duration? }`, where `date`/`local` are the start.
  - New `convertIcsRecurrenceDates` and `generateIcsRecurrenceDate`. Each value is generated as its own `RDATE` line.
  - **Breaking:** `recurrenceDate?: IcsDateObject` on `IcsTimezoneProp` is replaced by `recurrenceDates?: IcsProperty<Date>[]`. It kept only the last `RDATE` line and only the first value of its list, and read it as UTC; now every value is kept and, like `DTSTART`, read and written as a local time in `TZOFFSETFROM` (RFC 5545 §3.6.5).
  - Timezone offsets use every `RDATE` onset of a `STANDARD`/`DAYLIGHT`, also together with an `RRULE`.
  - `@ts-ics/schema-zod`: new `zIcsRecurrenceDate`, `zIcsRecurrenceDatePeriod`, `zIcsRecurrenceDates` and `parseIcsRecurrenceDates`; event, todo and journal validate `recurrenceDates`, timezone props validate `recurrenceDates` instead of `recurrenceDate`.
- 146d0c6: Support `CONTACT`, `RESOURCES`, `RELATED-TO`, `REQUEST-STATUS`, `CALSCALE` and every iTIP `METHOD` (RFC 5545 §3.7.1, §3.8.1.10, §3.8.4.2, §3.8.4.5, §3.8.8.3, RFC 5546 §1.4). #287
  
  - `contacts: IcsText[]` in events, todos and journals, `contact: IcsText` in free/busy, with `ALTREP` and `LANGUAGE`.
  - `resources: IcsResources[]` in events and todos: one entry per `RESOURCES` line, with `ALTREP` and `LANGUAGE`.
  - `relatedTo: IcsRelatedTo[]` in events, todos and journals, with `RELTYPE` as `relationType`.
  - `requestStatuses: IcsRequestStatus[]` in events, todos, journals and free/busy: `{ value: { code, description, data? }, language? }`.
  - `calendarScale` in calendars (`CALSCALE`); it is no longer kept in `iana`. New `calendarScales`.
  - `calendarMethods` lists `PUBLISH`, `REQUEST`, `REPLY`, `ADD`, `CANCEL`, `REFRESH`, `COUNTER` and `DECLINECOUNTER`; other methods are still accepted.
  - **Breaking:** these properties were kept in `iana` before and are typed fields now.
  - **Breaking:** the type `IcsCalenderMethod` is renamed to `IcsCalendarMethod`.
  - `@ts-ics/schema-zod`: new `zIcsResources`, `zIcsRelatedTo`, `zIcsRequestStatus` and `zIcsCalendarScale`; schemas follow the new shapes.
- a460b6c: Support the properties of RFC 7986 §5 on calendars, events, todos and journals. #288
  
  - Calendar: `names` (`NAME`) and `descriptions` (`DESCRIPTION`) as `IcsText[]`, one entry per language; `uid`, `lastModified` (always written in UTC), `url`, `categories`, `refreshInterval` (`REFRESH-INTERVAL`, written with `VALUE=DURATION`), `source`, `color` and `images`.
  - Event, todo, journal: `color`, `images` and `conferences`.
  - New `IcsImage` (`IMAGE`): `{ type: "uri", url }` or `{ type: "binary", binary }`, with `formatType`, `altRep` and `display`. New `imageDisplayTypes`.
  - New `IcsConference` (`CONFERENCE`): `{ value, features?, label?, language? }`. New `conferenceFeatures`.
  - New `convertIcsImage`, `generateIcsImage`, `convertIcsConference` and `generateIcsConference`.
  - **Breaking:** the calendar `name?: IcsProperty<string>` (`X-WR-CALNAME`) is replaced by `names?: IcsText[]` (`NAME`). Without a `NAME`, `X-WR-CALNAME` is read into `names`. The generator writes the first name as `X-WR-CALNAME` too.
  - **Breaking:** these properties were kept in `iana` before and are typed fields now.
  - Properties are now always generated before the sub-components of their component (RFC 5545 §3.4, §3.6). Before, properties stored as arrays (e.g. `categories`), `nonStandard` and `iana` were written after `VALARM`s.
  - `@ts-ics/schema-zod`: new `zIcsImage` and `zIcsConference`; schemas follow the new shapes.
- bd5a222: Keep the other parameters of `LAST-MODIFIED` in `VTIMEZONE` and of `DTSTART` in `STANDARD`/`DAYLIGHT`, so X- and IANA parameters on these lines round trip (RFC 5545 §3.8.7.3, §3.8.2.4). #327
  
  - **Breaking:** `IcsTimezone.lastModified` is an `IcsDateObject` (`{ date, nonStandard?, iana? }`) instead of a `Date`, like `lastModified` of events, todos and journals. It is always generated in UTC.
  - **Breaking:** `IcsTimezoneProp.start` is an `IcsProperty<Date>` (`{ value, nonStandard?, iana? }`) instead of a `Date`. The onset is unchanged, it moved to `start.value`. `TZID` and `VALUE` are not kept, because `DTSTART` must be a local `DATE-TIME` here (RFC 5545 §3.6.5).
  - `@ts-ics/schema-zod`: `zIcsTimezone` and `zIcsTimezoneProp` follow the new shapes.
- f7fb639: Correct value types of GEO, PRIORITY, the enumerated values and attendee parameters (RFC 5545 §3.3). #291
  
  - **Breaking:** `geo` is `IcsProperty<{ lat: number; lon: number }>` instead of a string (GEO, §3.8.1.6). The generator never writes the FLOATs in exponent notation.
  - **Breaking:** `priority` is `IcsProperty<number>` instead of a string (PRIORITY, §3.8.1.9). `@ts-ics/schema-zod` accepts integers from 0 to 9 and no longer has `priority` on journals, which RFC 5545 does not allow.
  - **Breaking:** `IcsClassType`, `IcsAttendeePartStatusType` and `FreeBusyType` accept any `iana-token` or `x-name` besides the known values (§3.8.1.3, §3.2.12, §3.2.9). The parser upper-cases CLASS, ROLE, PARTSTAT, CUTYPE and FBTYPE values, as they are case-insensitive.
  - `attendeePartStatusTypes` lists the PARTSTAT values of all components and now includes `COMPLETED` and `IN-PROCESS`; `eventAttendeePartStatusTypes`, `todoAttendeePartStatusTypes` and `journalAttendeePartStatusTypes` list them per component.
  - Attendee `role` and `cutype` are typed as `IcsAttendeeRoleType` and `IcsAttendeeCalendarUserType`, with the known values in `attendeeRoleTypes` and `attendeeCalendarUserTypes` (§3.2.16, §3.2.3).
  - **Breaking:** attendees and organizers have `language` (LANGUAGE, §3.2.10); it is no longer kept in `iana`.
  - `recurrenceRule.byMonth` stays 0-based (JavaScript month index), now documented.
  - `@ts-ics/schema-zod`: new `zIcsGeo` and `zIcsPriority`; `zIcsClassType`, the attendee and the free/busy schemas accept other values.

### Minor Changes

- 15ad153: Support VALARM inside VTODO (RFC 5545 §3.6.2, §3.6.6): `IcsTodo` now has an optional `alarms` property, which the parser, the generator and `schema-zod` handle the same way as on `IcsEvent`. Previously, alarms nested in a VTODO were dropped. #276

### Patch Changes

- Updated dependencies [f9121f2]
- Updated dependencies [9537589]
- Updated dependencies [b2bc284]
- Updated dependencies [ab772af]
- Updated dependencies [5d1666d]
- Updated dependencies [4f8c4ff]
- Updated dependencies [b9512b7]
- Updated dependencies [6f94cc4]
- Updated dependencies [eda6544]
- Updated dependencies [264a9cd]
- Updated dependencies [07f40f8]
- Updated dependencies [da2b877]
- Updated dependencies [1db70f2]
- Updated dependencies [431e895]
- Updated dependencies [5bf35bb]
- Updated dependencies [23c25f9]
- Updated dependencies [d5e607f]
- Updated dependencies [9645762]
- Updated dependencies [6b9c1f4]
- Updated dependencies [838116f]
- Updated dependencies [42d6684]
- Updated dependencies [fcdd88e]
- Updated dependencies [ca6586f]
- Updated dependencies [725bf9b]
- Updated dependencies [60d7d98]
- Updated dependencies [146d0c6]
- Updated dependencies [a460b6c]
- Updated dependencies [db96337]
- Updated dependencies [a68c883]
- Updated dependencies [bd5a222]
- Updated dependencies [b0a5224]
- Updated dependencies [15ad153]
- Updated dependencies [21af371]
- Updated dependencies [f7fb639]
  - ts-ics@3.0.0

## 2.4.10

### Patch Changes

- Updated dependencies [4304896]
  - ts-ics@2.4.10

## 2.4.9

### Patch Changes

- Updated dependencies [93de8f0]
- Updated dependencies [c32476e]
  - ts-ics@2.4.9

## 2.4.8

### Patch Changes

- 9badda9: Support date-less todo components (no `DTSTART`, `DUE` or `DURATION`) as allowed by RFC 5545 (gh#257).
- Updated dependencies [9badda9]
  - ts-ics@2.4.8

## 2.4.7

### Patch Changes

- Updated dependencies [03ee225]
  - ts-ics@2.4.7

## 2.4.6

### Patch Changes

- Updated dependencies [c8d6fc3]
  - ts-ics@2.4.6

## 2.4.5

### Patch Changes

- 3761884: fix: find active VTIMEZONE observance instead of using last element #247
- Updated dependencies [3761884]
  - ts-ics@2.4.5

## 2.4.4

### Patch Changes

- 090419b: refactor: switch Zod import to v4 syntax
- Updated dependencies [090419b]
  - ts-ics@2.4.4

## 2.4.3

### Patch Changes

- 5defdc6: Allow a null value for the Duration or End Union field.
- Updated dependencies [5defdc6]
  - ts-ics@2.4.3

## 2.4.2

### Patch Changes

- 284ae27: Add CUTYPE support to IcsAttendee for calendar resource types (ROOM, RESOURCE, etc.) per RFC 5545
- Updated dependencies [284ae27]
  - ts-ics@2.4.2

## 2.4.1

### Patch Changes

- Updated dependencies [94ad687]
  - ts-ics@2.4.1

## 2.4.0

### Patch Changes

- Updated dependencies [bf5320f]
  - ts-ics@2.4.0

## 2.3.1

### Patch Changes

- Updated dependencies [69a0bcc]
- Updated dependencies [c7409c3]
  - ts-ics@2.3.1

## 2.3.0

### Minor Changes

- 2d371ae: Fix typo in IcsWeekdayNumber.occurence #216

### Patch Changes

- Updated dependencies [2d371ae]
- Updated dependencies [e0eba50]
- Updated dependencies [3d5ed04]
- Updated dependencies [ba62b8a]
  - ts-ics@2.3.0

## 2.2.0

### Minor Changes

- f73149a: upgrade zod to version 4.0.1 and update schema definitions

### Patch Changes

- ts-ics@2.2.0

## 2.1.8

### Patch Changes

- Updated dependencies [2162874]
  - ts-ics@2.1.8

## 2.1.7

### Patch Changes

- Updated dependencies [6c2b1de]
  - ts-ics@2.1.7

## 2.1.6

### Patch Changes

- 69ffcb4: Add description ALTREP for event in zod schema
  - ts-ics@2.1.6

## 2.1.5

### Patch Changes

- Updated dependencies [4fd87b3]
  - ts-ics@2.1.5

## 2.1.4

### Patch Changes

- 7c9fab9: Add RSVP support to attendee schema and parsing logic and fix double generation of attendee role
- Updated dependencies [7c9fab9]
  - ts-ics@2.1.4

## 2.1.3

### Patch Changes

- 41a08e8: Add missing properties to zIcsCalendar schema (todos, journals, freeBusy)
  - ts-ics@2.1.3

## 2.1.2

### Patch Changes

- Updated dependencies [916e073]
  - ts-ics@2.1.2

## 2.1.1

### Patch Changes

- Updated dependencies [34f2592]
  - ts-ics@2.1.1

## 2.1.0

### Minor Changes

- 7dd6035: Add `VJOURNAL`
- 24eca58: Add `VTODO`
- a2cbe8c: Add `VFREEBUSY`

### Patch Changes

- Updated dependencies [7dd6035]
- Updated dependencies [24eca58]
- Updated dependencies [a2cbe8c]
  - ts-ics@2.1.0

## 2.0.5

### Patch Changes

- Updated dependencies [5d3b862]
  - ts-ics@2.0.5

## 2.0.4

### Patch Changes

- Updated dependencies [327c1a1]
  - ts-ics@2.0.4

## 2.0.3

### Patch Changes

- Updated dependencies [0a73bcb]
  - ts-ics@2.0.3

## 2.0.2

### Patch Changes

- Updated dependencies [4473fd0]
- Updated dependencies [56a7c29]
  - ts-ics@2.0.2

## 2.0.0

### Major Changes

- 08ee37f: # Use standard schema in core library

  2.0 of ts-ics introduces standard-schema in core library and drops zod. Now you can bring in your own validation library or use one of the provided schema packages e.g. `@ts-ics/schema-zod`.

  Naming conventions have been restructured, e.g. type `VCalendar` has been renamed to `IcsCalendar` and `icsCalendarToObject` has been renamed to `convertIcsCalendar`.
  Parsing functions have been removed from the core library. These can now be imported from the schema libraries e.g. `import { parseIcsCalendar } from "@ts-ics/schema-zod"`.

### Minor Changes

- 0ac8dc8: Add support for non-standard properties #152

### Patch Changes

- 60501a4: Reduce bundle size by 2kb by inverting Ics object keys instead of hardcoding them.
- Updated dependencies [0ac8dc8]
- Updated dependencies [d101b4c]
- Updated dependencies [7643615]
- Updated dependencies [60501a4]
- Updated dependencies [08ee37f]
  - ts-ics@2.0.0
