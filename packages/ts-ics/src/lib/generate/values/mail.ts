/**
 * @param isOption Deprecated: wraps the result in double quotes without
 * escaping it. Pass the unquoted result to `generateIcsOptions` with
 * `quoted: true` instead.
 */
export const generateIcsMail = (email: string, isOption?: boolean) =>
  isOption ? `"MAILTO:${email}"` : `MAILTO:${email}`;
