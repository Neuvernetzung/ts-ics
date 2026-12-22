---
"ts-ics": patch
---

Parse property, parameter and component names case-insensitively and allow digits in names (RFC 5545 3.1). Lines such as `summary:hello` or `X-ABC2:foo` are no longer appended to the previous value, and parameters like `tzid=` are recognised.
