import { VALARM_OBJECT_KEY, VEVENT_OBJECT_KEY } from "@/constants";
import { VEVENT_TO_OBJECT_KEYS } from "@/constants/keys/event";
import type { ConvertEvent } from "@/types";

import { convertIcsAlarm } from "./alarm";
import { convertIcsAttendee } from "../values/attendee";
import { convertIcsDuration } from "../values/duration";
import { convertIcsOrganizer } from "../values/organizer";
import { convertIcsRecurrenceRule } from "../values/recurrenceRule";
import { convertIcsTimeStamp } from "../values/timeStamp";
import { convertIcsExceptionDates } from "../values/exceptionDate";
import { convertIcsRecurrenceId } from "../values/recurrenceId";
import { convertIcsClass } from "../values/class";
import { convertIcsEventStatus } from "../values/status";
import { convertIcsTimeTransparent } from "../values/timeTransparent";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsCategories } from "../values/categories";
import { convertIcsInteger } from "../values/integer";
import { convertIcsText } from "../values";
import { getLineOptionValue } from "../utils/options";

export const convertIcsEvent = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertEvent<T>>
): ReturnType<ConvertEvent<T>> => {
  const [schema, input, options] = args;

  let altRep: string | undefined;

  const event = _convertIcsComponent(schema, input, {
    icsComponent: VEVENT_OBJECT_KEY,
    objectKeyMap: VEVENT_TO_OBJECT_KEYS,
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
      created: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      lastModified: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      description: ({ line }) => {
        const altRepOption = getLineOptionValue(line.options, "ALTREP");

        if (altRepOption) altRep = altRepOption;

        return convertIcsText(undefined, line);
      },
      location: ({ line }) => convertIcsText(undefined, line),
      comment: ({ line }) => convertIcsText(undefined, line),
      summary: ({ line }) => convertIcsText(undefined, line),
      recurrenceRule: ({ line }) =>
        convertIcsRecurrenceRule(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      duration: ({ line }) => convertIcsDuration(undefined, line),
      organizer: ({ line }) => convertIcsOrganizer(undefined, line),
      sequence: ({ line }) => convertIcsInteger(undefined, line),
      class: ({ line }) => convertIcsClass(undefined, line),
      recurrenceId: ({ line }) =>
        convertIcsRecurrenceId(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      status: ({ line }) => convertIcsEventStatus(undefined, line),
      timeTransparent: ({ line }) => convertIcsTimeTransparent(undefined, line),
    },
    convertArrayValues: {
      // CATEGORIES may appear more than once; all lines are merged (RFC 5545 §3.8.1.2)
      categories: ({ line }) => convertIcsCategories(line),
      attendees: ({ line }) => convertIcsAttendee(undefined, line),
      exceptionDates: ({ line }) =>
        convertIcsExceptionDates(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    childComponents: {
      alarms: {
        icsComponent: VALARM_OBJECT_KEY,
        convert: (alarmComponent) =>
          convertIcsAlarm(undefined, alarmComponent, {
            nonStandard: options?.nonStandard,
            timezones: options?.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
    },
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
    nonStandard: options?.nonStandard,
  });

  if (altRep) {
    event.descriptionAltRep = altRep;
  }

  return event;
};
