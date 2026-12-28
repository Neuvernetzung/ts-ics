---
"ts-ics": major
---

Remove deprecated APIs. #297

- **Breaking:** `generateIcsMail` is removed. Use `mailtoUri(email)`; instead of `generateIcsMail(email, true)`, pass the unquoted `mailtoUri(email)` to `generateIcsOptions` with `quoted: true`.
- **Breaking:** the `skipFormatLines` option of the generators is removed. It had no effect since every line is folded as it is generated (#281).
