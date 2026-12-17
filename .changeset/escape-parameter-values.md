---
"ts-ics": patch
---

Prevent property injection in generated output (#264): parameter values are now encoded per RFC 6868 and quoted when they contain `;`, `:` or `,`, text values encode a bare CR as `\n`, and raw line breaks are never emitted inside a content line. Parameter names and non-standard property names must be valid iCalendar names (letters, digits and `-`); generation throws otherwise. The parser now splits parameters outside of quotes and decodes RFC 6868.

Note: parameter values that were already wrapped in double quotes by the caller (e.g. non-standard options) are no longer passed through verbatim: `"a:b"` is now emitted as `"^'a:b^'"` and parses back to `"a:b"`. Pass the value unquoted instead.
