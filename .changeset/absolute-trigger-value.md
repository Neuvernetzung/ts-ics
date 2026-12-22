---
"ts-ics": patch
---

Absolute alarm triggers are now generated as `TRIGGER;VALUE=DATE-TIME:…Z` (RFC 5545 §3.8.6.3), so they parse back as absolute instead of an empty relative trigger (#268). The parser now only sets `options.related` on relative triggers that have a `RELATED` parameter, instead of always adding `options: {}`.
