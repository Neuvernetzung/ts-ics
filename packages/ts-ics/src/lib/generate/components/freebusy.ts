import { VFREEBUSY_TO_KEYS } from "@/constants/keys/freebusy";

import type { IcsFreeBusy } from "@/types";

import { generateIcsAttendee } from "../values/attendee";
import { generateIcsOrganizer } from "../values/organizer";
import { generateIcsTimeStamp } from "../values/timeStamp";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { generateIcsFreeBusyTime } from "../values/freebusyValue";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { VFREEBUSY_OBJECT_KEY } from "@/constants";
import { generateIcsText } from "../values";

export const generateIcsFreeBusy = <T extends NonStandardValuesGeneric>(
  freeBusy: IcsFreeBusy,
  options?: Pick<
    GenerateIcsComponentProps<IcsFreeBusy, T>,
    "nonStandard" | "skipFormatLines" | "timezones" | "onUnknownTimezone"
  >
) =>
  _generateIcsComponent(freeBusy, {
    icsComponent: VFREEBUSY_OBJECT_KEY,
    icsKeyMap: VFREEBUSY_TO_KEYS,
    legacyArrayKeys: { comment: "comments" },
    generateValues: {
      stamp: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          forceUtc: true,
        }),
      start: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      end: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      organizer: ({ value }) => generateIcsOrganizer(value),
    },
    generateArrayValues: {
      comments: ({ icsKey, value }) => generateIcsText(icsKey, value),
      attendees: ({ value }) => generateIcsAttendee(value, "ATTENDEE"),
      freeBusy: ({ value }) => generateIcsFreeBusyTime(value, "FREEBUSY"),
    },
    nonStandard: options?.nonStandard,
    skipFormatLines: options?.skipFormatLines,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
