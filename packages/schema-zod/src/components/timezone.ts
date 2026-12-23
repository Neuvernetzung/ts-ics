import { zIcsProperty } from "../values/property";
import {
	convertIcsTimezone,
	type IcsTimezone,
	type NonStandardValuesGeneric,
	type ParseTimezone,
} from "ts-ics";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsDateObject } from "../values/date";
import { zIcsTimezoneProp } from "./timezoneProp";

export const zIcsTimezone: z.ZodType<
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsTimezone<any>,
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsTimezone<any>
> = z.object({
	id: zIcsProperty(z.string()),
	lastModified: zIcsDateObject.optional(),
	url: zIcsProperty(z.url()).optional(),
	props: z.array(zIcsTimezoneProp),
	nonStandard: z.record(z.string(), z.any()).optional(),
	...zIcsUnknownComponentValuesShape,
});

export const parseIcsTimezone = <T extends NonStandardValuesGeneric>(
	...props: Parameters<ParseTimezone<T>>
): ReturnType<ParseTimezone<T>> => convertIcsTimezone(zIcsTimezone, ...props);
