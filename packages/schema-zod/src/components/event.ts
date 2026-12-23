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
  convertIcsEvent,
  type NonStandardValuesGeneric,
  type IcsEvent,
  type IcsEventBase,
  type IcsEventDurationOrEnd,
  type ParseEvent,
} from "ts-ics";
import * as z from "zod";
import { zIcsAttachment } from "../values/attachment";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsDateObject } from "../values/date";
import { zIcsExceptionDates } from "../values/exceptionDate";
import { zIcsRecurrenceDates } from "../values/recurrenceDate";
import { zIcsAttendee } from "../values/attendee";
import { zIcsDurationProperty } from "../values/duration";
import { zIcsRecurrenceRule } from "../values/recurrenceRule";
import { zIcsAlarm } from "./alarm";
import { zIcsTimeTransparentType } from "../values/timeTransparent";
import { zIcsClassType } from "../values/class";
import { zIcsGeo } from "../values/geo";
import { zIcsPriority } from "../values/priority";
import { zIcsOrganizer } from "../values/organizer";
import { zIcsEventStatusType } from "../values/status";
import { zIcsRecurrenceId } from "../values/recurrenceId";

export const zIcsDurationOrEnd: z.ZodType<
  IcsEventDurationOrEnd,
  IcsEventDurationOrEnd
> = z.union([
  z.object({ duration: zIcsDurationProperty, end: z.never().nullish() }),
  z.object({ duration: z.never().nullish(), end: zIcsDateObject }),
  z.object({ duration: z.never().nullish(), end: z.never().nullish() }),
]);

export const zIcsEventBase: z.ZodType<IcsEventBase, IcsEventBase> = z.object({
  summary: zIcsText.optional(),
  uid: zIcsProperty(z.string()),
  created: zIcsDateObject.optional(),
  lastModified: zIcsDateObject.optional(),
  stamp: zIcsDateObject,
  start: zIcsDateObject,
  location: zIcsText.optional(),
  description: zIcsText.optional(),
  categories: z.array(zIcsCategories).optional(),
  exceptionDates: zIcsExceptionDates.optional(),
  recurrenceDates: zIcsRecurrenceDates.optional(),
  recurrenceRule: zIcsRecurrenceRule.optional(),
  alarms: z.array(zIcsAlarm).optional(),
  timeTransparent: zIcsProperty(zIcsTimeTransparentType).optional(),
  url: zIcsProperty(z.url()).optional(),
  geo: zIcsProperty(zIcsGeo).optional(),
  class: zIcsProperty(zIcsClassType).optional(),
  organizer: zIcsOrganizer.optional(),
  priority: zIcsProperty(zIcsPriority).optional(),
  sequence: zIcsProperty(z.number().int()).optional(),
  status: zIcsProperty(zIcsEventStatusType).optional(),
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
});

export const zIcsEvent: z.ZodType<
  // biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
  IcsEvent<any>,
  // biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
  IcsEvent<any>
> = z.intersection(zIcsEventBase, zIcsDurationOrEnd);

export const parseIcsEvent = <T extends NonStandardValuesGeneric>(
  ...props: Parameters<ParseEvent<T>>
): ReturnType<ParseEvent<T>> => convertIcsEvent(zIcsEvent, ...props);
