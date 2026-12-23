---
"ts-ics": major
"@ts-ics/schema-zod": major
---

Correct value types of GEO, PRIORITY, the enumerated values and attendee parameters (RFC 5545 §3.3). #291

- **Breaking:** `geo` is `IcsProperty<{ lat: number; lon: number }>` instead of a string (GEO, §3.8.1.6). The generator never writes the FLOATs in exponent notation.
- **Breaking:** `priority` is `IcsProperty<number>` instead of a string (PRIORITY, §3.8.1.9). `@ts-ics/schema-zod` accepts integers from 0 to 9 and no longer has `priority` on journals, which RFC 5545 does not allow.
- **Breaking:** `IcsClassType`, `IcsAttendeePartStatusType` and `FreeBusyType` accept any `iana-token` or `x-name` besides the known values (§3.8.1.3, §3.2.12, §3.2.9). The parser upper-cases CLASS, ROLE, PARTSTAT, CUTYPE and FBTYPE values, as they are case-insensitive.
- `attendeePartStatusTypes` lists the PARTSTAT values of all components and now includes `COMPLETED` and `IN-PROCESS`; `eventAttendeePartStatusTypes`, `todoAttendeePartStatusTypes` and `journalAttendeePartStatusTypes` list them per component.
- Attendee `role` and `cutype` are typed as `IcsAttendeeRoleType` and `IcsAttendeeCalendarUserType`, with the known values in `attendeeRoleTypes` and `attendeeCalendarUserTypes` (§3.2.16, §3.2.3).
- **Breaking:** attendees and organizers have `language` (LANGUAGE, §3.2.10); it is no longer kept in `iana`.
- `recurrenceRule.byMonth` stays 0-based (JavaScript month index), now documented.
- `@ts-ics/schema-zod`: new `zIcsGeo` and `zIcsPriority`; `zIcsClassType`, the attendee and the free/busy schemas accept other values.
