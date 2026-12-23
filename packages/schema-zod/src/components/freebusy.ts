import {
	zIcsProperty,
	zIcsText,
	zIcsRequestStatus,
} from "../values/property";
import {
	convertIcsFreeBusy,
	type NonStandardValuesGeneric,
	type IcsFreeBusy,
	type ParseFreeBusy,
	freeBusyTypes,
	type IcsFreeBusyTimeValueDurationOrEnd,
	type IcsFreeBusyTimeValueBase,
	type IcsFreeBusyTimeValue,
	type IcsFreeBusyTime,
} from "ts-ics";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsOtherParametersShape } from "../values/unknown";
import { zIcsAttendee } from "../values/attendee";
import { zIcsClassType } from "../values/class";
import { zIcsDateObject } from "../values/date";
import { zIcsDuration } from "../values/duration";
import { zIcsOrganizer } from "../values/organizer";

export const zIcsFreeBusyValueDurationOrEnd: z.ZodType<
	IcsFreeBusyTimeValueDurationOrEnd,
	IcsFreeBusyTimeValueDurationOrEnd
> = z.union([
	z.object({ duration: zIcsDuration, end: z.never().nullish() }),
	z.object({ duration: z.never().nullish(), end: z.date() }),
]);

export const zIcsFreeBusyValueBase: z.ZodType<
	IcsFreeBusyTimeValueBase,
	IcsFreeBusyTimeValueBase
> = z.object({
	start: z.date(),
});

export const zIcsFreeBusyValue: z.ZodType<
	IcsFreeBusyTimeValue,
	IcsFreeBusyTimeValue
> = z.intersection(zIcsFreeBusyValueBase, zIcsFreeBusyValueDurationOrEnd);

export const zIcsFreeBusyTime: z.ZodType<IcsFreeBusyTime, IcsFreeBusyTime> =
	z.object({
		type: z.union([z.enum(freeBusyTypes), z.string()]).optional(),
		values: z.array(zIcsFreeBusyValue),
		...zIcsOtherParametersShape,
	});

export const zIcsFreeBusy: z.ZodType<
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsFreeBusy<any>,
	// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
	IcsFreeBusy<any>
> = z.object({
	uid: zIcsProperty(z.string()),
	start: zIcsDateObject.optional(),
	end: zIcsDateObject.optional(),
	stamp: zIcsDateObject,
	url: zIcsProperty(z.url()).optional(),
	class: zIcsProperty(zIcsClassType).optional(),
	organizer: zIcsOrganizer.optional(),
	attendees: z.array(zIcsAttendee).optional(),
	comments: z.array(zIcsText).optional(),
	contact: zIcsText.optional(),
	requestStatuses: z.array(zIcsRequestStatus).optional(),
	freeBusy: z.array(zIcsFreeBusyTime).optional(),
	nonStandard: z.record(z.string(), z.any()).optional(),
	...zIcsUnknownComponentValuesShape,
});

export const parseIcsFreeBusy = <T extends NonStandardValuesGeneric>(
	...props: Parameters<ParseFreeBusy<T>>
): ReturnType<ParseFreeBusy<T>> => convertIcsFreeBusy(zIcsFreeBusy, ...props);
