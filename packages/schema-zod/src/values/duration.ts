import {
	convertIcsDuration,
	type IcsDuration,
	type IcsDurationProperty,
	type ParseDuration,
} from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

const zIcsDurationShape = {
	before: z.boolean().optional(),
	weeks: z.number().optional(),
	days: z.number().optional(),
	hours: z.number().optional(),
	minutes: z.number().optional(),
	seconds: z.number().optional(),
};

export const zIcsDuration: z.ZodType<IcsDuration, IcsDuration> =
	z.object(zIcsDurationShape);

/** DURATION as a property, with the parameters it has no typed field for. */
export const zIcsDurationProperty: z.ZodType<
	IcsDurationProperty,
	IcsDurationProperty
> = z.object({ ...zIcsDurationShape, ...zIcsOtherParametersShape });

export const parseIcsDuration: ParseDuration = (...props) =>
	convertIcsDuration(zIcsDuration, ...props);
