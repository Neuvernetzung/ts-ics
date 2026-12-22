---
"ts-ics": patch
---

Only treat `BEGIN:`/`END:` as component delimiters when they form their own content line. `BEGIN:`/`END:` inside a property value (e.g. a `SUMMARY`) no longer truncates the value or breaks parsing of the calendar. #305
