import {
	zIcsProperty,
	zIcsText,
	zIcsTimezoneName,
} from "../values/property";
import {
	convertIcsTimezoneProp,
	type IcsTimezoneProp,
	type NonStandardValuesGeneric,
	type ParseTimezoneProp,
	TIMEZONE_PROP_COMPONENTS,
} from "ts-ics";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsDateObject } from "../values/date";
import { zIcsRecurrenceRule } from "../values/recurrenceRule";

export const zIcsTimezoneProp: z.ZodType<
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsTimezoneProp<any>,
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsTimezoneProp<any>
> = z.object({
	type: z.enum(TIMEZONE_PROP_COMPONENTS),
	start: zIcsProperty(z.date()),
	offsetTo: zIcsProperty(z.string()),
	offsetFrom: zIcsProperty(z.string()),
	recurrenceRule: zIcsRecurrenceRule.optional(),
	comments: z.array(zIcsText).optional(),
	recurrenceDate: zIcsDateObject.optional(),
	names: z.array(zIcsTimezoneName).optional(),
	nonStandard: z.record(z.string(), z.any()).optional(),
	...zIcsUnknownComponentValuesShape,
});

export const parseIcsTimezoneProp = <T extends NonStandardValuesGeneric>(
	...props: Parameters<ParseTimezoneProp<T>>
): ReturnType<ParseTimezoneProp<T>> =>
	convertIcsTimezoneProp(zIcsTimezoneProp, ...props);
