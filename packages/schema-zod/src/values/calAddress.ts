import { type CalAddressUri, hasUriScheme } from "ts-ics";
import * as z from "zod";

/** A CAL-ADDRESS (RFC 5545 §3.3.3): a URI with a scheme, e.g. `mailto:jane@example.com` or `urn:uuid:…`. */
export const zIcsCalAddressUri = z.custom<CalAddressUri>(
	(value) => typeof value === "string" && hasUriScheme(value),
	{ message: "Expected a URI with a scheme, e.g. mailto:jane@example.com" },
);
