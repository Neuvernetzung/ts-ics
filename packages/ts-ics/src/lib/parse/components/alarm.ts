import { VALARM_OBJECT_KEY } from "@/constants";
import { VALARM_TO_OBJECT_KEYS } from "@/constants/keys/alarm";
import type { ConvertAlarm, IcsAlarm } from "@/types";

import { convertIcsAttachment } from "../values/attachment";
import { convertIcsAttendee } from "../values/attendee";
import { convertIcsDuration } from "../values/duration";
import { convertIcsTrigger } from "../values/trigger";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsInteger, convertIcsProperty, convertIcsText } from "../values";
import { getIcsOtherParameters } from "../utils/otherParameters";

export const convertIcsAlarm = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertAlarm<T>>
): ReturnType<ConvertAlarm<T>> => {
  const [schema, input, options] = args;

  return _convertIcsComponent(schema, input, {
    icsComponent: VALARM_OBJECT_KEY,
    objectKeyMap: VALARM_TO_OBJECT_KEYS,
    convertValues: {
      // ACTION values are case-insensitive (RFC 5545 §2).
      action: ({ line }) =>
        convertIcsProperty(
          line,
          line.value.toUpperCase()
        ) as IcsAlarm["action"],
      trigger: ({ line }) =>
        convertIcsTrigger(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      duration: ({ line }) => ({
        ...convertIcsDuration(undefined, line),
        ...getIcsOtherParameters(line.options, []),
      }),
      repeat: ({ line }) =>
        convertIcsProperty(line, convertIcsInteger(undefined, line)),
      description: ({ line }) => convertIcsText(undefined, line),
      summary: ({ line }) => convertIcsText(undefined, line),
    },
    convertArrayValues: {
      attachments: ({ line }) => convertIcsAttachment(undefined, line),
      attendees: ({ line }) => convertIcsAttendee(undefined, line),
    },
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
