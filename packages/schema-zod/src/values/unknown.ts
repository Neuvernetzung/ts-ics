import type {
	IcsOtherParameters,
	IcsUnknownComponent,
	IcsUnknownComponentValues,
	IcsUnknownProperty,
	Line,
	LineOptions,
} from "ts-ics";
import * as z from "zod";

export const zIcsLineOptions: z.ZodType<LineOptions, LineOptions> = z.record(
	z.string(),
	z.union([z.string(), z.array(z.string())]),
);

export const zIcsLine: z.ZodType<Line, Line> = z.object({
	value: z.string(),
	options: zIcsLineOptions.optional(),
});

export const zIcsUnknownProperty: z.ZodType<
	IcsUnknownProperty,
	IcsUnknownProperty
> = z.object({
	name: z.string(),
	value: z.string(),
	options: zIcsLineOptions.optional(),
});

export const zIcsUnknownComponent: z.ZodType<
	IcsUnknownComponent,
	IcsUnknownComponent
> = z.object({
	name: z.string(),
	properties: z.array(zIcsUnknownProperty),
	get components() {
		return z.array(zIcsUnknownComponent);
	},
});

/** Spread into a value schema: parameters it has no typed field for (RFC 5545 §3.2). */
export const zIcsOtherParametersShape = {
	nonStandard: zIcsLineOptions.optional(),
	iana: zIcsLineOptions.optional(),
} satisfies Record<keyof IcsOtherParameters, z.ZodType>;

/** Spread into a component schema: IANA properties and unknown components it keeps. */
export const zIcsUnknownComponentValuesShape = {
	iana: z.record(z.string(), z.array(zIcsLine)).optional(),
	unknownComponents: z.array(zIcsUnknownComponent).optional(),
} satisfies Record<keyof IcsUnknownComponentValues, z.ZodType>;
