---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Keep the parameters of every property: text properties get `ALTREP` and `LANGUAGE`, all other single values become objects (RFC 5545 §3.2, §3.8.1). #199

- **Breaking:** `summary`, `description`, `location` and `comment` (every component) are `IcsText`: `{ value, altRep?, language?, nonStandard?, iana? }`.
- **Breaking:** `descriptionAltRep` is removed. Use `description.altRep`.
- **Breaking:** the other single values are `IcsProperty<T>`: `{ value, nonStandard?, iana? }`. Calendar: `version`, `prodId`, `method`, `name`. Event, todo, journal: `uid`, `url`, `geo`, `priority`, `class`, `status`, `sequence`, plus `timeTransparent` (event) and `percentComplete` (todo). Free/busy: `uid`, `url`. Timezone: `id`, `url`. Timezone prop: `offsetFrom`, `offsetTo`. Alarm: `action`, `repeat`.
- `recurrenceRule` and the `duration` property carry `nonStandard` and `iana` themselves. `IcsDuration` is unchanged, so a relative trigger has no parameter fields; the property type is `IcsDurationProperty`.
- **Breaking:** `convertIcsText` returns `IcsText`, `generateIcsText` and `generateIcsInteger` take the property object.
- New `convertIcsProperty` and `generateIcsProperty` helpers.
- `TZNAME` stays a string for now (#286). `ATTACH` is handled in #205.
- `@ts-ics/schema-zod`: schemas follow the new shapes. New `zIcsProperty`, `zIcsText` and `zIcsDurationProperty`.
