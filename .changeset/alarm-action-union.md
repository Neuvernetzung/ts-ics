---
"ts-ics": major
"@ts-ics/schema-zod": major
---

`IcsAlarm` is a union by ACTION, with the requirements of RFC 5545 §3.6.6. #290

- **Breaking:** `IcsAlarm` is `IcsAudioAlarm | IcsDisplayAlarm | IcsEmailAlarm | IcsCustomAlarm`, and `action` is required.
  - AUDIO: at most one `attachments` entry; no `description`, `summary` or `attendees`.
  - DISPLAY: `description` is required; no `summary`, `attendees` or `attachments`.
  - EMAIL: `description`, `summary` and at least one `attendees` entry are required.
  - Other actions: `NONE` (RFC 9074), `PROCEDURE` or an `X-` name, with every property optional.
- **Breaking:** `duration` and `repeat` must be set together or not at all (`IcsAlarmRepeat`).
- The parser upper-cases ACTION values, as they are case-insensitive.
- New `isIcsAlarmAction(alarm, action)` narrows an alarm, as TypeScript does not narrow by `alarm.action.value`.
- `@ts-ics/schema-zod`: `zIcsAlarm` validates by ACTION and no longer defaults a missing `action` to `DISPLAY`. New `zIcsAudioAlarm`, `zIcsDisplayAlarm`, `zIcsEmailAlarm`, `zIcsCustomAlarm` and `zIcsAlarmRepeat`. An event or todo with an invalid alarm no longer passes validation.
