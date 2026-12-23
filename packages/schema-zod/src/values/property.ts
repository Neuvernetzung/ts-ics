import {
	conferenceFeatures,
	imageDisplayTypes,
	type IcsConference,
	type IcsImage,
	type IcsCategories,
	type IcsRelatedTo,
	type IcsRequestStatus,
	type IcsResources,
	type IcsText,
	type IcsTimezoneName,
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

/** One IMAGE line with FMTTYPE, ALTREP and DISPLAY (RFC 7986 §5.10). */
export const zIcsImage: z.ZodType<IcsImage, IcsImage> = z.union([
	z.object({
		type: z.literal("uri"),
		url: z.url(),
		binary: z.never().optional(),
		formatType: z.string().optional(),
		altRep: z.string().optional(),
		display: z.array(z.union([z.enum(imageDisplayTypes), z.string()])).optional(),
		...zIcsOtherParametersShape,
	}),
	z.object({
		type: z.literal("binary"),
		url: z.never().optional(),
		binary: z.string(),
		formatType: z.string().optional(),
		altRep: z.string().optional(),
		display: z.array(z.union([z.enum(imageDisplayTypes), z.string()])).optional(),
		...zIcsOtherParametersShape,
	}),
]);

/** One CONFERENCE line with FEATURE, LABEL and LANGUAGE (RFC 7986 §5.11). */
export const zIcsConference: z.ZodType<IcsConference, IcsConference> = z.object({
	value: z.url(),
	features: z
		.array(z.union([z.enum(conferenceFeatures), z.string()]))
		.optional(),
	label: z.string().optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});
