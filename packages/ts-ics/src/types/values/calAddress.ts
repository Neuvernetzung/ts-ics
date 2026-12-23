/**
 * A CAL-ADDRESS (RFC 5545 §3.3.3): a URI including its scheme, e.g.
 * `mailto:jane@example.com`, `urn:uuid:…` or `tel:+1-555-0100`.
 */
export type CalAddressUri = `${string}:${string}`;
