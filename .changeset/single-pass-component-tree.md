---
"ts-ics": major
---

Parse ICS input with a single-pass tokenizer and a component tree (RFC 5545 3.1, 3.6) instead of regex passes per component level. Parsing is 15–40 % faster.

- Lines are split and unfolded once; components are built with a `BEGIN`/`END` stack. The new `parseIcsComponentTree` returns this tree, including unknown IANA and X- components.
- The component converters (`convertIcsCalendar`, `convertIcsEvent`, …) accept a raw string or an `IcsComponentNode`. Nested components are converted from the tree without parsing again.
- **Breaking:** unbalanced `BEGIN`/`END` (missing, unexpected or mismatched `END`) now throws an error with the line number instead of being parsed leniently.
- **Breaking:** properties and components inside an unknown component (e.g. `BEGIN:X-FOO`) are no longer mixed into the parent component.
- **Breaking:** the regex helpers `createGetRegex` and `createReplaceRegex` were removed.
