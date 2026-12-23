import {
	attendeePartStatusTypes,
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
	role: z.string().optional(),
	partstat: z.enum(attendeePartStatusTypes).optional(),
	dir: z.url().optional(),
	sentBy: z.email().optional(),
	rsvp: z.boolean().optional(),
	cutype: z.string().optional(),
	...zIcsOtherParametersShape,
});

export const parseIcsAttendee: ParseAttendee = (...props) =>
	convertIcsAttendee(zIcsAttendee, ...props);
