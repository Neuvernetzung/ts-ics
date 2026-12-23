import type { CalAddressUri } from "../types";

const URI_SCHEME_REGEX = /^[a-z][a-z0-9+.-]*:/i;
const MAILTO_REGEX = /^mailto:/i;

/** Whether `value` starts with a URI scheme (RFC 3986 §3.1). */
export const hasUriScheme = (value: string): value is CalAddressUri =>
  URI_SCHEME_REGEX.test(value);

/**
 * Turns an email address into a `mailto:` URI for a CAL-ADDRESS (RFC 5545 §3.3.3).
 * A value that already has a URI scheme is returned unchanged.
 *
 * @example mailtoUri("jane@example.com") // "mailto:jane@example.com"
 */
export const mailtoUri = (email: string): CalAddressUri =>
  hasUriScheme(email) ? email : `mailto:${email}`;

/**
 * The email address of a `mailto:` URI (scheme case-insensitive), otherwise `undefined`.
 *
 * @example emailFromUri("MAILTO:jane@example.com") // "jane@example.com"
 * @example emailFromUri("urn:uuid:123") // undefined
 */
export const emailFromUri = (uri: string): string | undefined =>
  MAILTO_REGEX.test(uri) ? uri.replace(MAILTO_REGEX, "") : undefined;
