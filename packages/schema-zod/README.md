# @ts-ics/schema-zod

[zod](https://zod.dev) schemas for the types of [ts-ics](https://github.com/Neuvernetzung/ts-ics), to validate parsed ICS data.

## Installation

`npm i ts-ics @ts-ics/schema-zod zod`

## Usage

```ts
import { parseIcsCalendar, parseIcsEvent } from "@ts-ics/schema-zod";

const calendar = parseIcsCalendar(icsCalendarString);
const event = parseIcsEvent(icsEventString);
```

The schemas (`zIcsCalendar`, `zIcsEvent`, `zIcsTodo`, …) implement [Standard Schema](https://github.com/standard-schema/standard-schema), so they can be passed to the converters of ts-ics:

```ts
import { convertIcsCalendar } from "ts-ics";
import { zIcsCalendar } from "@ts-ics/schema-zod";

const calendar = convertIcsCalendar(zIcsCalendar, icsCalendarString);
```

Upgrading from v2? See the [migration guide](https://github.com/Neuvernetzung/ts-ics/blob/master/packages/ts-ics/MIGRATION.md#ts-icsschema-zod).

## License

MIT
