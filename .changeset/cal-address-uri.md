---
"ts-ics": patch
---

CAL-ADDRESS values (`ORGANIZER`, `ATTENDEE`, `SENT-BY`, `MEMBER`, `DELEGATED-FROM`) are only prefixed with `MAILTO:` when they have no URI scheme yet, so values like `urn:uuid:…` are written unchanged. The parser now only removes a leading `mailto:` instead of every occurrence. #277
