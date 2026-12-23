import {
	convertIcsRecurrenceRule,
	type IcsRecurrenceRule,
	type ParseRecurrenceRule,
	recurrenceRuleFrequencies,
} from "ts-ics";
import * as z from "zod";
import { zIcsDateObject } from "./date";
import { zIcsOtherParametersShape } from "./unknown";
import { zIcsWeekDay, zIcsWeekdayNumber } from "./weekDay";

export const zIcsRecurrenceRule: z.ZodType<
	IcsRecurrenceRule,
	IcsRecurrenceRule
> = z.object({
	frequency: z.enum(recurrenceRuleFrequencies),
	until: zIcsDateObject.optional(),
	count: z.number().optional(),
	interval: z.number().optional(),
	bySecond: z.array(z.number().min(0).max(60)).optional(),
	byMinute: z.array(z.number().min(0).max(59)).optional(),
	byHour: z.array(z.number().min(0).max(23)).optional(),
	byDay: z.array(zIcsWeekdayNumber).optional(),
	byMonthday: z.array(z.number().min(-31).max(31)).optional(),
	byYearday: z.array(z.number().min(1).max(366)).optional(),
	byWeekNo: z.array(z.number().min(1).max(53)).optional(),
	byMonth: z.array(z.number().min(0).max(11)).optional(),
	bySetPos: z.array(z.number().min(-366).max(366)).optional(),
	workweekStart: zIcsWeekDay.optional(),
	...zIcsOtherParametersShape,
});

export const parseIcsRecurrenceRule: ParseRecurrenceRule = (...props) =>
	convertIcsRecurrenceRule(zIcsRecurrenceRule, ...props);
