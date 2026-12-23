import { convertIcsRequestStatus } from "../values/requestStatus";
import { VFREEBUSY_OBJECT_KEY } from "@/constants";
import { VFREEBUSY_TO_OBJECT_KEYS } from "@/constants/keys/freebusy";
import type { ConvertFreeBusy } from "@/types";

import { convertIcsAttendee } from "../values/attendee";
import { convertIcsOrganizer } from "../values/organizer";
import { convertIcsTimeStamp } from "../values/timeStamp";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { convertIcsFreeBusyTime } from "../values/freebusyValue";
import { _convertIcsComponent } from "./_component";
import { convertIcsText } from "../values";

export const convertIcsFreeBusy = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertFreeBusy<T>>
): ReturnType<ConvertFreeBusy<T>> => {
  const [schema, input, options] = args;

  return _convertIcsComponent(schema, input, {
    icsComponent: VFREEBUSY_OBJECT_KEY,
    objectKeyMap: VFREEBUSY_TO_OBJECT_KEYS,
    convertValues: {
      stamp: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      start: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      end: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      organizer: ({ line }) => convertIcsOrganizer(undefined, line),
      contact: ({ line }) => convertIcsText(undefined, line),
    },
    convertArrayValues: {
      comments: ({ line }) => convertIcsText(undefined, line),
      requestStatuses: ({ line }) => convertIcsRequestStatus(line),
      attendees: ({ line }) => convertIcsAttendee(undefined, line),
      freeBusy: ({ line }) => convertIcsFreeBusyTime(undefined, line),
    },
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
