import {
	convertIcsDate,
	convertIcsDateTime,
	dateObjectTypes,
	type IcsDateObject,
	type ParseDate,
} from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

export const zIcsDateObject: z.ZodType<IcsDateObject, IcsDateObject> = z.object(
	{
		date: z.date(),
		type: z.enum(dateObjectTypes).optional(),
		timezone: z.string().optional(),
		floating: z.literal(true).optional(),
		...zIcsOtherParametersShape,
	},
);

export const parseIcsDate: ParseDate = (...props) =>
	convertIcsDate(z.date(), ...props);

export const parseIcsDateTime: ParseDate = (...props) =>
	convertIcsDateTime(z.date(), ...props);
