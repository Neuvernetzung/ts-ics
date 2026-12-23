import {
	attendeeCalendarUserTypes,
	attendeePartStatusTypes,
	attendeeRoleTypes,
	convertIcsAttendee,
	type IcsAttendee,
	type ParseAttendee,
} from "ts-ics";
import * as z from "zod";
import { zIcsOtherParametersShape } from "./unknown";

export const zIcsAttendee: z.ZodType<IcsAttendee, IcsAttendee> = z.object({
	email: z.email(),
	name: z.string().optional(),
	member: z.array(z.email()).optional(),
	delegatedFrom: z.array(z.email()).optional(),
	delegatedTo: z.array(z.email()).optional(),
	role: z.union([z.enum(attendeeRoleTypes), z.string()]).optional(),
	partstat: z.union([z.enum(attendeePartStatusTypes), z.string()]).optional(),
	dir: z.url().optional(),
	sentBy: z.email().optional(),
	rsvp: z.boolean().optional(),
	cutype: z.union([z.enum(attendeeCalendarUserTypes), z.string()]).optional(),
	language: z.string().optional(),
	...zIcsOtherParametersShape,
});

export const parseIcsAttendee: ParseAttendee = (...props) =>
	convertIcsAttendee(zIcsAttendee, ...props);
