---
"ts-ics": major
"@ts-ics/schema-zod": major
---

CAL-ADDRESSes are complete URIs (RFC 5545 §3.3.3). #292

- **Breaking:** `IcsAttendee.email` and `IcsOrganizer.email` are renamed to `uri` and hold the complete URI including its scheme, e.g. `"mailto:jane@example.com"` or `"urn:uuid:…"`. `sentBy`, `member`, `delegatedFrom` and `delegatedTo` are complete URIs too. All of them are typed as `CalAddressUri` (`` `${string}:${string}` ``).
- **Breaking:** the parser no longer removes the `mailto:` scheme. The generator writes URIs unchanged and only prepends `mailto:` (lower-case, before `MAILTO:`) to a value without a scheme.
- New `mailtoUri(email)` (`"a@b.de"` → `"mailto:a@b.de"`, a value with a scheme is returned unchanged), `emailFromUri(uri)` (the address of a `mailto:` URI, otherwise `undefined`) and `hasUriScheme(value)`.
- `generateIcsMail` is deprecated, use `mailtoUri`.
- **Breaking:** `@ts-ics/schema-zod` validates these fields with the new `zIcsCalAddressUri` (a URI with a scheme) instead of `z.email()`.

Migration: `{ email: "a@b.de" }` → `{ uri: mailtoUri("a@b.de") }`, and `attendee.email` → `emailFromUri(attendee.uri)`.
