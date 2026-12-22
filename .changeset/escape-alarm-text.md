---
"ts-ics": patch
---

Escape and unescape TEXT values of VALARM `DESCRIPTION` and `SUMMARY` (#269). Generating `description: "a,b;c"` now yields `DESCRIPTION:a\,b\;c` and line breaks are encoded as `\n`; parsing `DESCRIPTION:a\,b` now yields `"a,b"`.
