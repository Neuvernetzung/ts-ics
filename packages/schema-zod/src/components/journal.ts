import {
	zIcsProperty,
	zIcsCategories,
	zIcsText,
	zIcsRelatedTo,
	zIcsRequestStatus,
	zIcsImage,
	zIcsConference,
} from "../values/property";
import {
	convertIcsJournal,
	type NonStandardValuesGeneric,
	type IcsJournal,
	type ParseJournal,
} from "ts-ics";
import * as z from "zod";
import { zIcsAttachment } from "../values/attachment";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsAttendee } from "../values/attendee";
import { zIcsClassType } from "../values/class";
import { zIcsDateObject } from "../values/date";
import { zIcsExceptionDates } from "../values/exceptionDate";
import { zIcsRecurrenceDates } from "../values/recurrenceDate";
import { zIcsOrganizer } from "../values/organizer";
import { zIcsRecurrenceId } from "../values/recurrenceId";
import { zIcsRecurrenceRule } from "../values/recurrenceRule";
import { zIcsJournalStatusType } from "../values/status";

export const zIcsJournal: z.ZodType<
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsJournal<any>,
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsJournal<any>
> = z.object({
	summary: zIcsText.optional(),
	uid: zIcsProperty(z.string()),
	created: zIcsDateObject.optional(),
	lastModified: zIcsDateObject.optional(),
	completed: zIcsDateObject.optional(),
	start: zIcsDateObject.optional(),
	stamp: zIcsDateObject,
	location: zIcsText.optional(),
	descriptions: z.array(zIcsText).optional(),
	categories: z.array(zIcsCategories).optional(),
	exceptionDates: zIcsExceptionDates.optional(),
	recurrenceDates: zIcsRecurrenceDates.optional(),
	recurrenceRule: zIcsRecurrenceRule.optional(),
	url: zIcsProperty(z.url()).optional(),
	geo: zIcsProperty(z.string()).optional(),
	class: zIcsProperty(zIcsClassType).optional(),
	organizer: zIcsOrganizer.optional(),
	priority: zIcsProperty(z.string()).optional(),
	sequence: zIcsProperty(z.number().int()).optional(),
	status: zIcsProperty(zIcsJournalStatusType).optional(),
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
	nonStandard: z.record(z.string(), z.any()).optional(),
	...zIcsUnknownComponentValuesShape,
	percentComplete: zIcsProperty(z.number().int()).optional(),
});

export const parseIcsJournal = <T extends NonStandardValuesGeneric>(
	...props: Parameters<ParseJournal<T>>
): ReturnType<ParseJournal<T>> => convertIcsJournal(zIcsJournal, ...props);
