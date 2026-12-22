const URI_SCHEME_REGEX = /^[a-z][a-z0-9+.-]*:/i;

const toCalAddress = (email: string) =>
  URI_SCHEME_REGEX.test(email) ? email : `MAILTO:${email}`;

/**
 * Generates a CAL-ADDRESS (RFC 5545 §3.3.3). `MAILTO:` is only prepended when
 * the value has no URI scheme yet, so values like `urn:uuid:…` or
 * `mailto:…` are written unchanged.
 *
 * @param isOption Deprecated: wraps the result in double quotes without
 * escaping it. Pass the unquoted result to `generateIcsOptions` with
 * `quoted: true` instead.
 */
export const generateIcsMail = (email: string, isOption?: boolean) =>
  isOption ? `"${toCalAddress(email)}"` : toCalAddress(email);
