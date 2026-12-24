import { mailtoUri } from "@/utils/calAddress";

/**
 * Generates a CAL-ADDRESS (RFC 5545 §3.3.3). `mailto:` is only prepended when
 * the value has no URI scheme yet.
 *
 * @deprecated Use `mailtoUri`.
 * @param isOption Deprecated: wraps the result in double quotes without
 * escaping it. Pass the unquoted result to `generateIcsOptions` with
 * `quoted: true` instead.
 */
export const generateIcsMail = (email: string, isOption?: boolean) =>
  isOption ? `"${mailtoUri(email)}"` : mailtoUri(email);
