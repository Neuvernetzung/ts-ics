import {
	zIcsProperty,
	zIcsCategories,
	zIcsText,
	zIcsRelatedTo,
	zIcsRequestStatus,
	zIcsImage,
	zIcsConference,
	zIcsResources,
} from "../values/property";
import {
	convertIcsTodo,
	type NonStandardValuesGeneric,
	type IcsTodo,
	type IcsTodoBase,
	type IcsTodoDurationOrDue,
	type ParseTodo,
} from "ts-ics";
import * as z from "zod";
import { zIcsAttachment } from "../values/attachment";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsAttendee } from "../values/attendee";
import { zIcsClassType } from "../values/class";
import { zIcsGeo } from "../values/geo";
import { zIcsPriority } from "../values/priority";
import { zIcsDateObject } from "../values/date";
import { zIcsDurationProperty } from "../values/duration";
import { zIcsExceptionDates } from "../values/exceptionDate";
import { zIcsRecurrenceDates } from "../values/recurrenceDate";
import { zIcsOrganizer } from "../values/organizer";
import { zIcsRecurrenceId } from "../values/recurrenceId";
import { zIcsRecurrenceRule } from "../values/recurrenceRule";
import { zIcsTodoStatusType } from "../values/status";
import { zIcsAlarm } from "./alarm";

export const zIcsDurationOrDue: z.ZodType<
	IcsTodoDurationOrDue,
	IcsTodoDurationOrDue
> = z.union([
	z.object({
		duration: zIcsDurationProperty,
		start: zIcsDateObject,
		due: z.never().nullish(),
	}),
	z.object({
		start: zIcsDateObject.optional(),
		duration: z.never().nullish(),
		due: zIcsDateObject.optional(),
	}),
]);

export const zIcsTodoBase: z.ZodType<IcsTodoBase, IcsTodoBase> = z.object({
	summary: zIcsText.optional(),
	uid: zIcsProperty(z.string()),
	created: zIcsDateObject.optional(),
	lastModified: zIcsDateObject.optional(),
	completed: zIcsDateObject.optional(),
	stamp: zIcsDateObject,
	location: zIcsText.optional(),
	description: zIcsText.optional(),
	categories: z.array(zIcsCategories).optional(),
	exceptionDates: zIcsExceptionDates.optional(),
	recurrenceDates: zIcsRecurrenceDates.optional(),
	recurrenceRule: zIcsRecurrenceRule.optional(),
	alarms: z.array(zIcsAlarm).optional(),
	url: zIcsProperty(z.url()).optional(),
	geo: zIcsProperty(zIcsGeo).optional(),
	class: zIcsProperty(zIcsClassType).optional(),
	organizer: zIcsOrganizer.optional(),
	priority: zIcsProperty(zIcsPriority).optional(),
	sequence: zIcsProperty(z.number().int()).optional(),
	status: zIcsProperty(zIcsTodoStatusType).optional(),
	attachments: z.array(zIcsAttachment).optional(),
	recurrenceId: zIcsRecurrenceId.optional(),
	attendees: z.array(zIcsAttendee).optional(),
	comments: z.array(zIcsText).optional(),
	contacts: z.array(zIcsText).optional(),
	relatedTo: z.array(zIcsRelatedTo).optional(),
	requestStatuses: z.array(zIcsRequestStatus).optional(),
	color: zIcsProperty(z.string()).optional(),
	images: z.array(zIcsImage).optional(),
	conferences: z.array(zIcsConference).optional(),
	resources: z.array(zIcsResources).optional(),
	nonStandard: z.record(z.string(), z.any()).optional(),
	...zIcsUnknownComponentValuesShape,
	percentComplete: zIcsProperty(z.number().int()).optional(),
});

// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
export const zIcsTodo: z.ZodType<IcsTodo<any>, IcsTodo<any>> = z.intersection(
	zIcsTodoBase,
	zIcsDurationOrDue,
);

export const parseIcsTodo = <T extends NonStandardValuesGeneric>(
	...props: Parameters<ParseTodo<T>>
): ReturnType<ParseTodo<T>> => convertIcsTodo(zIcsTodo, ...props);
