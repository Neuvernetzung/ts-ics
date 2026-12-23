import {
	convertIcsRecurrenceDates,
	type IcsRecurrenceDate,
	type IcsRecurrenceDatePeriod,
	type IcsRecurrenceDates,
	type ParseRecurrenceDates,
} from "ts-ics";
import * as z from "zod";
import { zIcsDateObject, zIcsDateObjectTzProps } from "./date";
import { zIcsDuration } from "./duration";
import { zIcsOtherParametersShape } from "./unknown";

const zIcsRecurrenceDatePeriodStart = {
	type: z.literal("PERIOD"),
	date: z.date(),
	local: zIcsDateObjectTzProps.optional(),
	...zIcsOtherParametersShape,
};

/** An RDATE value with `VALUE=PERIOD`: an explicit end or a duration (RFC 5545 §3.3.9). */
export const zIcsRecurrenceDatePeriod: z.ZodType<
	IcsRecurrenceDatePeriod,
	IcsRecurrenceDatePeriod
> = z.union([
	z.object({
		...zIcsRecurrenceDatePeriodStart,
		end: z.object({
			date: z.date(),
			local: zIcsDateObjectTzProps.optional(),
		}),
		duration: z.never().nullish(),
	}),
	z.object({
		...zIcsRecurrenceDatePeriodStart,
		end: z.never().nullish(),
		duration: zIcsDuration,
	}),
]);

/** One RDATE value: a DATE, a DATE-TIME or a PERIOD (RFC 5545 §3.8.5.2). */
export const zIcsRecurrenceDate: z.ZodType<
	IcsRecurrenceDate,
	IcsRecurrenceDate
> = z.union([zIcsRecurrenceDatePeriod, zIcsDateObject]);

export const zIcsRecurrenceDates: z.ZodType<
	IcsRecurrenceDates,
	IcsRecurrenceDates
> = z.array(zIcsRecurrenceDate);

export const parseIcsRecurrenceDates: ParseRecurrenceDates = (...props) =>
	convertIcsRecurrenceDates(zIcsRecurrenceDates, ...props);
