import { zIcsProperty, zIcsText } from "../values/property";
import {
  convertIcsAlarm,
  type ParseAlarm,
  type IcsAlarm,
  type IcsAlarmRepeat,
  type IcsAudioAlarm,
  type IcsCustomAlarm,
  type IcsDisplayAlarm,
  type IcsEmailAlarm,
  type NonStandardValuesGeneric,
} from "ts-ics";
import * as z from "zod";
import { zIcsUnknownComponentValuesShape } from "../values/unknown";
import { zIcsTrigger } from "../values/trigger";
import { zIcsAttendee } from "../values/attendee";
import { zIcsDurationProperty } from "../values/duration";
import { zIcsAttachment } from "../values/attachment";

export const zIcsAlarmRepeat: z.ZodType<IcsAlarmRepeat, IcsAlarmRepeat> =
  z.union([
    z.object({
      duration: zIcsDurationProperty,
      repeat: zIcsProperty(z.number().int().nonnegative()),
    }),
    z.object({ duration: z.never().nullish(), repeat: z.never().nullish() }),
  ]);

const zIcsAlarmBaseShape = {
  trigger: zIcsTrigger,
  nonStandard: z.record(z.string(), z.any()).optional(),
  ...zIcsUnknownComponentValuesShape,
};

export const zIcsAudioAlarm: z.ZodType<IcsAudioAlarm, IcsAudioAlarm> =
  z.intersection(
    z.object({
      ...zIcsAlarmBaseShape,
      action: zIcsProperty(z.literal("AUDIO")),
      attachments: z.tuple([zIcsAttachment]).optional(),
      description: z.never().optional(),
      summary: z.never().optional(),
      attendees: z.never().optional(),
    }),
    zIcsAlarmRepeat
  );

export const zIcsDisplayAlarm: z.ZodType<IcsDisplayAlarm, IcsDisplayAlarm> =
  z.intersection(
    z.object({
      ...zIcsAlarmBaseShape,
      action: zIcsProperty(z.literal("DISPLAY")),
      description: zIcsText,
      summary: z.never().optional(),
      attendees: z.never().optional(),
      attachments: z.never().optional(),
    }),
    zIcsAlarmRepeat
  );

export const zIcsEmailAlarm: z.ZodType<IcsEmailAlarm, IcsEmailAlarm> =
  z.intersection(
    z.object({
      ...zIcsAlarmBaseShape,
      action: zIcsProperty(z.literal("EMAIL")),
      description: zIcsText,
      summary: zIcsText,
      attendees: z.tuple([zIcsAttendee], zIcsAttendee),
      attachments: z.array(zIcsAttachment).optional(),
    }),
    zIcsAlarmRepeat
  );

export const zIcsCustomAlarm: z.ZodType<IcsCustomAlarm, IcsCustomAlarm> =
  z.intersection(
    z.object({
      ...zIcsAlarmBaseShape,
      action: zIcsProperty(
        z.union([
          z.literal(["NONE", "PROCEDURE"]),
          z.templateLiteral(["X-", z.string()]),
        ])
      ),
      description: zIcsText.optional(),
      summary: zIcsText.optional(),
      attendees: z.array(zIcsAttendee).optional(),
      attachments: z.array(zIcsAttachment).optional(),
    }),
    zIcsAlarmRepeat
  );

// biome-ignore lint/suspicious/noExplicitAny: the schema accepts any non-standard values
export const zIcsAlarm: z.ZodType<IcsAlarm<any>, IcsAlarm<any>> = z.union([
  zIcsAudioAlarm,
  zIcsDisplayAlarm,
  zIcsEmailAlarm,
  zIcsCustomAlarm,
]);

export const parseIcsAlarm = <T extends NonStandardValuesGeneric>(
  ...props: Parameters<ParseAlarm<T>>
): ReturnType<ParseAlarm<T>> => convertIcsAlarm(zIcsAlarm, ...props);
