import type {
	IcsCategories,
	IcsRelatedTo,
	IcsRequestStatus,
	IcsResources,
	IcsText,
	IcsTimezoneName,
} from "ts-ics";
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

/** One RESOURCES line with ALTREP and LANGUAGE (RFC 5545 §3.8.1.10). */
export const zIcsResources: z.ZodType<IcsResources, IcsResources> = z.object({
	value: z.array(z.string()),
	altRep: z.string().optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});

/** One RELATED-TO line with RELTYPE (RFC 5545 §3.8.4.5). */
export const zIcsRelatedTo: z.ZodType<IcsRelatedTo, IcsRelatedTo> = z.object({
	value: z.string(),
	relationType: z.string().optional(),
	...zIcsOtherParametersShape,
});

/** One REQUEST-STATUS line with LANGUAGE (RFC 5545 §3.8.8.3). */
export const zIcsRequestStatus: z.ZodType<IcsRequestStatus, IcsRequestStatus> =
	z.object({
		value: z.object({
			code: z.string(),
			description: z.string(),
			data: z.string().optional(),
		}),
		language: z.string().optional(),
		...zIcsOtherParametersShape,
	});
