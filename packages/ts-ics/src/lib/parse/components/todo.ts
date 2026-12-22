import { VALARM_OBJECT_KEY, VTODO_OBJECT_KEY } from "@/constants";
import { VTODO_TO_OBJECT_KEYS } from "@/constants/keys/todo";
import type { ConvertTodo } from "@/types";

import { convertIcsAlarm } from "./alarm";
import { convertIcsAttendee } from "../values/attendee";
import { convertIcsDuration } from "../values/duration";
import { convertIcsOrganizer } from "../values/organizer";
import { convertIcsRecurrenceRule } from "../values/recurrenceRule";
import { convertIcsTimeStamp } from "../values/timeStamp";
import { convertIcsExceptionDates } from "../values/exceptionDate";
import { convertIcsRecurrenceId } from "../values/recurrenceId";
import { convertIcsClass } from "../values/class";
import { convertIcsTodoStatus } from "../values/status";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsCategories } from "../values/categories";
import { convertIcsInteger, convertIcsText } from "../values";

export const convertIcsTodo = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertTodo<T>>
): ReturnType<ConvertTodo<T>> => {
  const [schema, rawTodoString, options] = args;

  return _convertIcsComponent(schema, rawTodoString, {
    icsComponent: VTODO_OBJECT_KEY,
    objectKeyMap: VTODO_TO_OBJECT_KEYS,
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
      due: ({ line }) =>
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
      completed: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      description: ({ line }) => convertIcsText(undefined, line),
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
      percentComplete: ({ line }) => convertIcsInteger(undefined, line),
      class: ({ line }) => convertIcsClass(undefined, line),
      recurrenceId: ({ line }) =>
        convertIcsRecurrenceId(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      status: ({ line }) => convertIcsTodoStatus(undefined, line),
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
        convert: (rawAlarmString) =>
          convertIcsAlarm(undefined, rawAlarmString, {
            nonStandard: options?.nonStandard,
            timezones: options?.timezones,
            onUnknownTimezone: options?.onUnknownTimezone,
          }),
      },
    },
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
