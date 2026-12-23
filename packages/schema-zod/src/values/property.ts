import type { IcsText } from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

/** A single property value with the parameters it has no typed field for (RFC 5545 §3.2). */
export const zIcsProperty = <TValue extends z.ZodType>(value: TValue) =>
	z.object({ value, ...zIcsOtherParametersShape });

/** COMMENT, DESCRIPTION, LOCATION and SUMMARY with ALTREP and LANGUAGE (RFC 5545 §3.8.1). */
export const zIcsText: z.ZodType<IcsText, IcsText> = z.object({
	value: z.string(),
	altRep: z.string().optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});
