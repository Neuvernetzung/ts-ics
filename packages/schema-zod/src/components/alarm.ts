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
import { zIcsDuration } from "../values/duration";
import { zIcsAttachment } from "../values/attachment";

// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
export const zIcsAlarm: z.ZodType<IcsAlarm<any>, IcsAlarm<any>> = z.object({
  action: z.string().default("DISPLAY"),
  description: z.string().optional(),
  trigger: zIcsTrigger,
  attendees: z.array(zIcsAttendee).optional(),
  duration: zIcsDuration.optional(),
  repeat: z.number().optional(),
  summary: z.string().optional(),
  attachments: z.array(zIcsAttachment).optional(),
  nonStandard: z.record(z.string(), z.any()).optional(),
  ...zIcsUnknownComponentValuesShape,
});

export const parseIcsAlarm = <T extends NonStandardValuesGeneric>(
  ...props: Parameters<ParseAlarm<T>>
): ReturnType<ParseAlarm<T>> => convertIcsAlarm(zIcsAlarm, ...props);
