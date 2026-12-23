import { classTypes, convertIcsClass, type ParseClassType } from "ts-ics";
import * as z from "zod";

/** CLASS: PUBLIC, PRIVATE, CONFIDENTIAL or any other `iana-token` / `x-name` (RFC 5545 §3.8.1.3). */
export const zIcsClassType = z.union([z.enum(classTypes), z.string()]);

export const parseIcsClassType: ParseClassType = (...props) =>
	convertIcsClass(zIcsClassType, ...props);
