---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep unknown IANA/X- properties, components and parameters, so calendars round trip without loss (RFC 5545 §3.2, §3.6, §3.8.8). #285

- **Breaking:** X- properties are always kept in `nonStandard`, also without a `nonStandard` option. Without an option for them, they are stored as `IcsUnknownProperty[]` (`{ name, value, options? }`) under their camel-cased name, with every occurrence and its parameters. Before, they were a string, only the last occurrence was kept, and they were dropped entirely without the `nonStandard` option.
- **Breaking:** `convertNonStandardValues` takes the X- properties as `IcsUnknownProperty[]` and only sets `nonStandard` if there is at least one.
- X- properties with a typed field (e.g. `X-WR-CALNAME` → `name`) are no longer duplicated into `nonStandard`.
- New `iana` field on every component: IANA properties without a typed field (e.g. `CALSCALE`, `CONFERENCE`, `RELATED-TO`), keyed by name, every occurrence kept.
- New `unknownComponents` field on every component: IANA and X- components without a converter (e.g. `VAVAILABILITY`, `X-FOO`), with all properties and sub-components.
- Attendee, organizer, attachment, trigger, date objects, recurrence ID and free/busy time carry parameters without a typed field in `nonStandard` (X- parameters) and `iana` (other parameters).
- The generator writes all of it back. Unhandled `nonStandard` values may be an `IcsUnknownProperty`, an array, or any value written as a string (as before).
- `@ts-ics/schema-zod`: the schemas accept the new fields, so validation keeps them. New `zIcsLine`, `zIcsLineOptions`, `zIcsUnknownProperty`, `zIcsUnknownComponent`.
