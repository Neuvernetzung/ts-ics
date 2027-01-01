# ts-ics

## 3.0.1

### Patch Changes

- 39a6817: Follow the `DURATION` grammar of RFC 5545 §3.3.6. Weeks next to other parts are written as days (`P9D` instead of `P1W2D`), so the result of `getDurationFromInterval` is written as `P0DT1H0M0S` instead of `P0W0DT1H0M0S`. Hours and seconds without minutes are written as `PT1H0M30S` instead of `PT1H30S`. A duration with a plus sign, such as `+P1D`, is read as one day instead of `NaN`.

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
  - **Breaking:** `@ts-ics/schema-zod` validates these fields with the new `zIcsCalAddressUri` (a URI with a scheme) instead of `z.email()`.
  
  Migration: `{ email: "a@b.de" }` → `{ uri: mailtoUri("a@b.de") }`, and `attendee.email` → `emailFromUri(attendee.uri)`.
- 266df3c: Flatten `IcsDateObject`: the `TZID` is `timezone`, the wall clock is derived from `date`. #293
  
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
- 9645762: Keep every occurrence of a configured `nonStandard` property (RFC 5545 §3.6: `x-prop` MAY occur more than once). #322
  
  - **Breaking:** `convert` of a `nonStandard` parse option now receives an object `{ line, lines }` (`ConvertNonStandardValueProps`) instead of the line. `line` is the last occurrence (as before), `lines` every occurrence in input order. `schema` validates the value returned by `convert`.
    Migration: `convert: (line) => line.value` becomes `convert: ({ line }) => line.value`.
  - `generate` of a `nonStandard` generate option may return `Line[]` to write one line per entry.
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
  - `@ts-ics/schema-zod`: schemas follow the new shapes. New `zIcsProperty`, `zIcsText` and `zIcsDurationProperty`.
- 1973b02: `extendByRecurrenceRule` follows RFC 5545 §3.3.10 for days that do not exist and for several `BY*` parts (#348).
  
  - **Breaking:** Days that do not exist are skipped and not counted for `COUNT`, instead of being moved to the end of the month. `FREQ=MONTHLY` from January 31 continues on March 31, not on February 28 and then on every 28th. The same applies to `FREQ=YEARLY` from February 29 and to the months of `BYMONTH`.
  - `BYWEEKNO` counts from the first week with at least four days in the year, respects `WKST`, resolves negative values from the end of the year, and skips week 53 in years without it.
  - `BYMONTHDAY` with `YEARLY` and without `BYMONTH` applies to every month instead of only the month of `start`.
  - `BYMONTH` limits the days of `BYYEARDAY` and `BYWEEKNO`, and with `WEEKLY` it is checked on each day of a week that spans two months.
  - `BYWEEKNO`, `BYYEARDAY` and `BYMONTHDAY` limit each other with `YEARLY`, instead of the last one replacing the others.
- 60d7d98: Support `RDATE` in `VEVENT`, `VTODO` and `VJOURNAL`, and keep every `RDATE` of `STANDARD`/`DAYLIGHT` (RFC 5545 §3.8.5.2). #224
  
  - New `recurrenceDates?: IcsRecurrenceDate[]` on `IcsEvent`, `IcsTodo` and `IcsJournal`. Every `RDATE` line and every value of its comma-separated list is kept, with the parameters of its line. A value is an `IcsDateObject` (`DATE` or `DATE-TIME`) or, with `VALUE=PERIOD`, an `IcsRecurrenceDatePeriod`: `{ type: "PERIOD", date, timezone?, end? | duration? }`, where `date`/`timezone` are the start.
  - New `convertIcsRecurrenceDates` and `generateIcsRecurrenceDate`. Each value is generated as its own `RDATE` line.
  - **Breaking:** `recurrenceDate?: IcsDateObject` on `IcsTimezoneProp` is replaced by `recurrenceDates?: IcsProperty<Date>[]`. It kept only the last `RDATE` line and only the first value of its list, and read it as UTC; now every value is kept and, like `DTSTART`, read and written as a local time in `TZOFFSETFROM` (RFC 5545 §3.6.5).
  - Timezone offsets use every `RDATE` onset of a `STANDARD`/`DAYLIGHT`, also together with an `RRULE`.
  - `@ts-ics/schema-zod`: new `zIcsRecurrenceDate`, `zIcsRecurrenceDatePeriod`, `zIcsRecurrenceDates` and `parseIcsRecurrenceDates`; event, todo and journal validate `recurrenceDates`, timezone props validate `recurrenceDates` instead of `recurrenceDate`.
- 27e581e: Recurrences and `VTIMEZONE` onsets no longer depend on the timezone of the process (#346).
  
  - `STANDARD`/`DAYLIGHT` RRULEs are expanded on their local time in `TZOFFSETFROM` (RFC 5545 §3.6.5). West of UTC, `BYDAY=-1SU` landed on the wrong Sunday before, so a DATE-TIME with a `TZID` that refers to a `VTIMEZONE` could get the wrong offset near a transition, when parsing and generating.
  - **Breaking:** `extendByRecurrenceRule` works on the UTC fields of `start` instead of the local fields of the process, e.g. the time of day, the weekday of `BYDAY` and the day of `BYMONTHDAY`. In a process with `TZ=UTC` nothing changes.
  - `start` of `extendByRecurrenceRule` may be a date object like `event.start`. With a `timezone`, looked up in the new `timezones` option (the `VTIMEZONE`s of the calendar) or as an IANA timezone, the occurrences keep its wall clock across DST changes (RFC 5545 §3.3.10), and a wall clock in a gap or overlap is resolved like any DATE-TIME with `TZID` (§3.3.5).
  - `BYDAY` with `MONTHLY`/`YEARLY` computes the n-th weekday directly instead of walking every day of the month or year, which makes the onsets of a `VTIMEZONE` much faster to expand.
  - `BYYEARDAY` accepts negative values (`-1` is the last day of the year), skips days the year does not have, and filters `HOURLY`/`MINUTELY`/`SECONDLY` occurrences by day of the year instead of by year.
  - An occurrence that a rule gives more than once counts once for `COUNT`.
  - **Breaking:** `getDurationFromInterval` returns the exact duration between two instants (a day is 24 hours) instead of counting calendar days in the timezone of the process.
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
- 287f2e6: Remove deprecated APIs. #297
  
  - **Breaking:** `generateIcsMail` is removed. Use `mailtoUri(email)`; instead of `generateIcsMail(email, true)`, pass the unquoted `mailtoUri(email)` to `generateIcsOptions` with `quoted: true`.
  - **Breaking:** the `skipFormatLines` option of the generators is removed. It had no effect since every line is folded as it is generated (#281).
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
- db96337: Parse ICS input with a single-pass tokenizer and a component tree (RFC 5545 3.1, 3.6) instead of regex passes per component level. Parsing is 15–40 % faster.
  
  - Lines are split and unfolded once; components are built with a `BEGIN`/`END` stack. The new `parseIcsComponentTree` returns this tree, including unknown IANA and X- components.
  - The component converters (`convertIcsCalendar`, `convertIcsEvent`, …) accept a raw string or an `IcsComponentNode`. Nested components are converted from the tree without parsing again.
  - **Breaking:** unbalanced `BEGIN`/`END` (missing, unexpected or mismatched `END`) now throws an error with the line number instead of being parsed leniently.
  - **Breaking:** properties and components inside an unknown component (e.g. `BEGIN:X-FOO`) are no longer mixed into the parent component.
  - **Breaking:** the regex helpers `createGetRegex` and `createReplaceRegex` were removed.
- bd5a222: Keep the other parameters of `LAST-MODIFIED` in `VTIMEZONE` and of `DTSTART` in `STANDARD`/`DAYLIGHT`, so X- and IANA parameters on these lines round trip (RFC 5545 §3.8.7.3, §3.8.2.4). #327
  
  - **Breaking:** `IcsTimezone.lastModified` is an `IcsDateObject` (`{ date, nonStandard?, iana? }`) instead of a `Date`, like `lastModified` of events, todos and journals. It is always generated in UTC.
  - **Breaking:** `IcsTimezoneProp.start` is an `IcsProperty<Date>` (`{ value, nonStandard?, iana? }`) instead of a `Date`. The onset is unchanged, it moved to `start.value`. `TZID` and `VALUE` are not kept, because `DTSTART` must be a local `DATE-TIME` here (RFC 5545 §3.6.5).
  - `@ts-ics/schema-zod`: `zIcsTimezone` and `zIcsTimezoneProp` follow the new shapes.
- 287f2e6: ts-ics v3 follows RFC 5545 closely: every property keeps its parameters, properties that may occur more than once are arrays, and unknown content is kept, so calendars round trip without loss. See the [migration guide](https://github.com/Neuvernetzung/ts-ics/blob/master/packages/ts-ics/MIGRATION.md) for every breaking change with before and after examples, and use `@ts-ics/migrate-data-to-v3` to migrate objects stored with the v2 types. #297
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

- f9121f2: Absolute alarm triggers are now generated as `TRIGGER;VALUE=DATE-TIME:…Z` (RFC 5545 §3.8.6.3), so they parse back as absolute instead of an empty relative trigger (#268). The parser now only sets `options.related` on relative triggers that have a `RELATED` parameter, instead of always adding `options: {}`.
- b2bc284: Only treat `BEGIN:`/`END:` as component delimiters when they form their own content line. `BEGIN:`/`END:` inside a property value (e.g. a `SUMMARY`) no longer truncates the value or breaks parsing of the calendar. #305
- 5d1666d: CAL-ADDRESS values (`ORGANIZER`, `ATTENDEE`, `SENT-BY`, `MEMBER`, `DELEGATED-FROM`) are only prefixed with `mailto:` when they have no URI scheme yet, so values like `urn:uuid:…` are written unchanged. #277
- 4f8c4ff: Parse property, parameter and component names case-insensitively and allow digits in names (RFC 5545 3.1). Lines such as `summary:hello` or `X-ABC2:foo` are no longer appended to the previous value, and parameters like `tzid=` are recognised.
- b9512b7: Fix CATEGORIES handling (#271): values are split only at unescaped commas and unescaped (`A\,B` becomes `A,B`), and the generator escapes `,`, `;` and `\` inside each category.
- 6f94cc4: Never write a `TZID` parameter on `VALUE=DATE` values, and always write `CREATED`, `LAST-MODIFIED` and `COMPLETED` in UTC, as RFC 5545 requires, even when the date object has a `timezone`.
- eda6544: Escape and unescape TEXT values of VALARM `DESCRIPTION` and `SUMMARY` (#269). Generating `description: "a,b;c"` now yields `DESCRIPTION:a\,b\;c` and line breaks are encoded as `\n`; parsing `DESCRIPTION:a\,b` now yields `"a,b"`.
- 264a9cd: Parse FREEBUSY periods with a date or week duration (#272): `20250101T000000Z/P1D`, `/P1W` and `/P1DT2H` now come back as a `duration` instead of an invalid `end` date.
- 07f40f8: Compute IANA timezone offsets (TZID without a matching `VTIMEZONE`) with one cached `Intl.DateTimeFormat` per timezone and `formatToParts` instead of two `toLocaleString` calls and date-string parsing per date, about 30x faster (#280). The validity check shares the same cache. Offsets no longer depend on the process timezone: before, a wall clock falling into a DST gap or fold of the server's `TZ` could produce an offset that was off by an hour.
- da2b877: Keep falsy parsed values (#267): the parser no longer drops values that convert to `0`, so `SEQUENCE:0`, `PERCENT-COMPLETE:0` and `REPEAT:0` now come back as `0` instead of `undefined`.
- 431e895: Faster line folding when generating (#281). Each content line is now folded as it is generated instead of splitting, re-folding and joining the whole document afterwards. Lines of at most 25 characters, or at most 75 ASCII characters, skip folding entirely, and long lines are cut with `slice` at UTF-8 octet boundaries instead of being rebuilt character by character. The output is unchanged: lines stay within 75 octets and surrogate pairs are never split. Generating 2000 UTC events now takes ~21 ms instead of ~70 ms.
- 838116f: Properties whose generated value is empty are now left out instead of being written as `KEY:undefined` (e.g. `DURATION:undefined` for an empty `duration: {}`), with and without parameters. The `omitGenerateKeys` component option is now honored. #273
- 725bf9b: Build records keyed by property and parameter names without a prototype. X- names such as `X-CONSTRUCTOR` or `X-HAS-OWN-PROPERTY` are stored as plain values in `nonStandard` instead of shadowing `Object.prototype` methods, a `__proto__` key is kept instead of being dropped, and generating such values with a `nonStandard` options object no longer picks up inherited methods. `nonStandard` and `line.options` now have a `null` prototype: use `Object.hasOwn(obj, key)` instead of `obj.hasOwnProperty(key)`.
- a68c883: Resolve `DTSTART` of `STANDARD`/`DAYLIGHT` sub-components with `TZOFFSETFROM` instead of `TZOFFSETTO` (RFC 5545 §3.6.5, #278), in both parsing and generation. Parsed timezone prop `start` instants are now the real transition instants (e.g. Europe/Berlin `DAYLIGHT` `DTSTART:19700329T020000` is `01:00Z`, not `00:00Z`), so they shift by the DST delta compared to before. `TZOFFSETFROM` is read through the line parser (parameters and any case are allowed); a missing `TZOFFSETTO` no longer throws a `TypeError`, and a missing or invalid `TZOFFSETFROM` throws a clear `Error`.
- b0a5224: Faster parsing and generation of dates with `TZID` (#279). `STANDARD`/`DAYLIGHT` onsets of a `VTIMEZONE` are now expanded once, cached per timezone, and looked up by binary search, instead of re-expanding every RRULE from its `DTSTART` for each date. Timezones are found through a cached `Map`, and the generator checks whether a `TZID` resolves without computing its offset. 2000 events with `TZID=Europe/Berlin` and a `VTIMEZONE` now parse in ~60 ms instead of ~17 s and generate in ~45 ms instead of ~35 s.
- 21af371: Never use the process timezone for a `TZID` that matches neither a `VTIMEZONE` nor an IANA timezone (#275). Such times are now parsed as floating times (the wall clock as the UTC fields of `date`, `timezone` keeps the `TZID`), so results no longer depend on the server's `TZ`. The generator no longer writes an unresolvable `TZID` (see #293 for how such dates are written). The new `onUnknownTimezone: "floating" | "throw"` option of the parse and generate functions (calendar, event, todo, journal, freebusy, timestamps) makes this explicit; `"throw"` throws an `Error` instead.

## 2.4.10

### Patch Changes

- 4304896: Prevent property injection in generated output (#264): parameter values are now encoded per RFC 6868 and quoted when they contain `;`, `:` or `,`, text values encode a bare CR as `\n`, and raw line breaks are never emitted inside a content line. Parameter names and non-standard property names must be valid iCalendar names (letters, digits and `-`); generation throws otherwise. The parser now splits parameters outside of quotes and decodes RFC 6868.

  Note: parameter values that were already wrapped in double quotes by the caller (e.g. non-standard options) are no longer passed through verbatim: `"a:b"` is now emitted as `"^'a:b^'"` and parses back to `"a:b"`. Pass the value unquoted instead.

## 2.4.9

### Patch Changes

- 93de8f0: Apply `COUNT` in `extendByRecurrenceRule` after the `BY*` rules have expanded and filtered each period, so filtering rules such as `FREQ=DAILY;BYDAY=TU;COUNT=3` return the requested number of occurrences. Exceptions (`EXDATE`) are now removed after `COUNT` for every frequency, as RFC 5545 specifies (gh#260).
- c32476e: Fix `extendByRecurrenceRule` for negative `BYMONTHDAY`, `BYMONTHDAY` on daily or shorter frequencies, `BYDAY` expansion on `MONTHLY`/`YEARLY` rules (keeps the `DTSTART` time of day, skips missing nth weekdays) and `BYSETPOS` indexing (gh#260).

## 2.4.8

### Patch Changes

- 9badda9: Support date-less todo components (no `DTSTART`, `DUE` or `DURATION`) as allowed by RFC 5545 (gh#257).

## 2.4.7

### Patch Changes

- 03ee225: Preserve Unicode text when folding calendar lines and count continuation spaces within the 75 byte limit.

## 2.4.6

### Patch Changes

- c8d6fc3: Duration conversion Issue with week value #250

## 2.4.5

### Patch Changes

- 3761884: fix: find active VTIMEZONE observance instead of using last element #247

## 2.4.4

### Patch Changes

- 090419b: refactor: switch Zod import to v4 syntax

## 2.4.3

### Patch Changes

- 5defdc6: Allow a null value for the Duration or End Union field.

## 2.4.2

### Patch Changes

- 284ae27: Add CUTYPE support to IcsAttendee for calendar resource types (ROOM, RESOURCE, etc.) per RFC 5545

## 2.4.1

### Patch Changes

- 94ad687: To ensure backward and Apple compatibility, ensure that the RRULE's FREQ is specified as the first rule part. #237

## 2.4.0

### Minor Changes

- bf5320f: Timezone DTSTART in local time #232

## 2.3.1

### Patch Changes

- 69a0bcc: Small optimization on component parsing
- c7409c3: Parses whitespace correctly when next line starts with whitespace

## 2.3.0

### Minor Changes

- 2d371ae: Fix typo in IcsWeekdayNumber.occurence #216
- e0eba50: Add integer value type
- 3d5ed04: Refactor the internal components into a more reusable pattern and also reduce the bundle size slightly.
- ba62b8a: Add text value type

## 2.2.0

## 2.1.8

### Patch Changes

- 2162874: Fix IcsDateObject serialization when a timezone is present #210

## 2.1.7

### Patch Changes

- 6c2b1de: Fix empty generation of duration #206

## 2.1.6

## 2.1.5

### Patch Changes

- 4fd87b3: Description AltRep support for Event #197

## 2.1.4

### Patch Changes

- 7c9fab9: Add RSVP support to attendee schema and parsing logic and fix double generation of attendee role

## 2.1.3

## 2.1.2

### Patch Changes

- 916e073: Update text escaping to strictly follow RFC 5545

## 2.1.1

### Patch Changes

- 34f2592: Fix: Correct handling of escaped newlines (\\n) in ICS files. Previously, escaped newlines were incorrectly processed during line folding, now they are preserved correctly in the output.

## 2.1.0

### Minor Changes

- 7dd6035: Add `VJOURNAL`
- 24eca58: Add `VTODO`
- a2cbe8c: Add `VFREEBUSY`

## 2.0.5

### Patch Changes

- 5d3b862: Fix missing SEQUENCE key #174

## 2.0.4

### Patch Changes

- 327c1a1: Propagate non standard values to child components

## 2.0.3

### Patch Changes

- 0a73bcb: Strip Z from timezone and apply offset to local timezone generation #166

## 2.0.2

### Patch Changes

- 4473fd0: Include date-fns in bundle to prevent peer-dependency conflicts
- 56a7c29: Add tests to generate event end from duration

## 2.0.1

### Patch Changes

- 2488a4d: Correctly handle RECURRENCE-ID #159

## 2.0.0

### Major Changes

- 08ee37f: # Use standard schema in core library

  2.0 of ts-ics introduces standard-schema in core library and drops zod. Now you can bring in your own validation library or use one of the provided schema packages e.g. `@ts-ics/schema-zod`.

  Naming conventions have been restructured, e.g. type `VCalendar` has been renamed to `IcsCalendar` and `icsCalendarToObject` has been renamed to `convertIcsCalendar`.
  Parsing functions have been removed from the core library. These can now be imported from the schema libraries e.g. `import { parseIcsCalendar } from "@ts-ics/schema-zod"`.

### Minor Changes

- 0ac8dc8: Add support for non-standard properties #152
- d101b4c: Remove lodash as peer dependency #145

### Patch Changes

- 7643615: Add test for recurrenceId #140
- 60501a4: Reduce bundle size by 2kb by inverting Ics object keys instead of hardcoding them.

## 1.6.8

### Patch Changes

- 4666c8d: parse recurrenceId when parsing event #153

## 1.6.7

### Patch Changes

- 9340426: Dont fold lines twice on generateCalendar #141

## 1.6.6

### Patch Changes

- eafde97: add support for X-WR-CALNAME
- 4071e2f: Escape commas and semicolons in value type of TEXT #134

## 1.6.5

### Patch Changes

- 9f05bb4: If Version is last key of Calendar Object, leftover line breaks break validation #130

## 1.6.4

### Patch Changes

- 52f4f6a: IcsRecurrenceRule Until - Correctly parse date value #123
- f531823: Dont throw on apple values #126

## 1.6.3

### Patch Changes

- eaa370e: Correctly handle VALUE=DATE in timeStamp #120

## 1.6.2

### Patch Changes

- 36343d5: Fix `until` creation inside rrule and remove `undefined` if until.local is unset #117

## 1.6.1

### Patch Changes

- 6581389: Handle LF file imports but also support LF line breaks inside DESCRIPTION string #115

## 1.6.0

### Minor Changes

- cf2565b: Correcly handle LF line breaks inside values #111

## 1.5.0

### Minor Changes

- 7fe6d53: Update date-fns to v4 #108

## 1.4.2

### Patch Changes

- 03c40c7: Custom time zone name make parsing ics calendar fails #104

## 1.4.1

### Patch Changes

- a290080: Update README and Deps #101

## 1.4.0

### Minor Changes

- 498943b: Add EXDATE to recurrenceRule and generate/parse #96

## 1.3.4

### Patch Changes

- 91783fa: Replace eslint with biome #89
- 57704e7: Update readme #91

## 1.3.3

### Patch Changes

- c81d494: Bump express from 4.18.2 to 4.19.2 #87
- bd3cd05: Bump webpack-dev-middleware from 5.3.3 to 5.3.4 #86

## 1.3.2

### Patch Changes

- 544e6ee: follow-redirects update #83

## 1.3.1

### Patch Changes

- 6a59628: defaultLocale zu getOffsetFromTimezoneId hinzufügen für Beständigkeit #79

## 1.3.0

### Minor Changes

- c8afddc: date-fns zu v3 updaten #65

### Patch Changes

- 27026ae: date-fns-tz entfernen und durch eigene Funktion ersetzen #64
- 3c4b8cc: public und tests zu .npmignore hinzufügen #70
- 9727efb: Struktur zu Monorepo ändern #73
- 9955f53: Docs hinzufügen #66
- 3d24db7: Github Actions updaten #68
