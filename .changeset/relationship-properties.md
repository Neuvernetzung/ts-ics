---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Support `CONTACT`, `RESOURCES`, `RELATED-TO`, `REQUEST-STATUS`, `CALSCALE` and every iTIP `METHOD` (RFC 5545 §3.7.1, §3.8.1.10, §3.8.4.2, §3.8.4.5, §3.8.8.3, RFC 5546 §1.4). #287

- `contacts: IcsText[]` in events, todos and journals, `contact: IcsText` in free/busy, with `ALTREP` and `LANGUAGE`.
- `resources: IcsResources[]` in events and todos: one entry per `RESOURCES` line, with `ALTREP` and `LANGUAGE`.
- `relatedTo: IcsRelatedTo[]` in events, todos and journals, with `RELTYPE` as `relationType`.
- `requestStatuses: IcsRequestStatus[]` in events, todos, journals and free/busy: `{ value: { code, description, data? }, language? }`.
- `calendarScale` in calendars (`CALSCALE`); it is no longer kept in `iana`. New `calendarScales`.
- `calendarMethods` lists `PUBLISH`, `REQUEST`, `REPLY`, `ADD`, `CANCEL`, `REFRESH`, `COUNTER` and `DECLINECOUNTER`; other methods are still accepted.
- **Breaking:** these properties were kept in `iana` before and are typed fields now.
- **Breaking:** the type `IcsCalenderMethod` is renamed to `IcsCalendarMethod`.
- `@ts-ics/schema-zod`: new `zIcsResources`, `zIcsRelatedTo`, `zIcsRequestStatus` and `zIcsCalendarScale`; schemas follow the new shapes.
