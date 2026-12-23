import type { IcsCategories, IcsText, IcsTimezoneName } from "ts-ics";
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

/** One CATEGORIES line with LANGUAGE (RFC 5545 §3.8.1.2). */
export const zIcsCategories: z.ZodType<IcsCategories, IcsCategories> = z.object({
	value: z.array(z.string()),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});

/** One TZNAME line with LANGUAGE (RFC 5545 §3.8.3.2). */
export const zIcsTimezoneName: z.ZodType<IcsTimezoneName, IcsTimezoneName> = z.object({
	value: z.string(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});
