---
"ts-ics": patch
---

Parse FREEBUSY periods with a date or week duration (#272): `20250101T000000Z/P1D`, `/P1W` and `/P1DT2H` now come back as a `duration` instead of an invalid `end` date.
