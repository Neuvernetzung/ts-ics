---
"ts-ics": patch
---

Keep falsy parsed values (#267): the parser no longer drops values that convert to `0`, so `SEQUENCE:0`, `PERCENT-COMPLETE:0` and `REPEAT:0` now come back as `0` instead of `undefined`.
