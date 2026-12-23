import { zIcsProperty, zIcsText } from "../values/property";
import {
  convertIcsAlarm,
  type ParseAlarm,
  type IcsAlarm,
  type NonStandardValuesGeneric,
} from "ts-ics";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsTrigger } from "../values/trigger";
import { zIcsAttendee } from "../values/attendee";
import { zIcsDurationProperty } from "../values/duration";
import { zIcsAttachment } from "../values/attachment";

// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
export const zIcsAlarm: z.ZodType<IcsAlarm<any>, IcsAlarm<any>> = z.object({
  action: zIcsProperty(z.string()).default({ value: "DISPLAY" }),
  description: zIcsText.optional(),
  trigger: zIcsTrigger,
  attendees: z.array(zIcsAttendee).optional(),
  duration: zIcsDurationProperty.optional(),
  repeat: zIcsProperty(z.number()).optional(),
  summary: zIcsText.optional(),
  attachments: z.array(zIcsAttachment).optional(),
  nonStandard: z.record(z.string(), z.any()).optional(),
  ...zIcsUnknownComponentValuesShape,
});

export const parseIcsAlarm = <T extends NonStandardValuesGeneric>(
  ...props: Parameters<ParseAlarm<T>>
): ReturnType<ParseAlarm<T>> => convertIcsAlarm(zIcsAlarm, ...props);
