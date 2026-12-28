---
"ts-ics": patch
---

CAL-ADDRESS values (`ORGANIZER`, `ATTENDEE`, `SENT-BY`, `MEMBER`, `DELEGATED-FROM`) are only prefixed with `mailto:` when they have no URI scheme yet, so values like `urn:uuid:…` are written unchanged. #277
