import { convertIcsImage } from "../values/image";
import { convertIcsConference } from "../values/conference";
import { convertIcsRelatedTo } from "../values/relatedTo";
import { convertIcsRequestStatus } from "../values/requestStatus";
import { convertIcsResources } from "../values/resources";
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
import { convertIcsRecurrenceDates } from "../values/recurrenceDate";
import { convertIcsRecurrenceId } from "../values/recurrenceId";
import { convertIcsClass } from "../values/class";
import { convertIcsGeo } from "../values/geo";
import { convertIcsTodoStatus } from "../values/status";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsAttachment } from "../values/attachment";
import { convertIcsProperty } from "../values/property";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { convertIcsCategories } from "../values/categories";
import { convertIcsInteger, convertIcsText } from "../values";

export const convertIcsTodo = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertTodo<T>>
): ReturnType<ConvertTodo<T>> => {
  const [schema, input, options] = args;

  return _convertIcsComponent(schema, input, {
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
      summary: ({ line }) => convertIcsText(undefined, line),
      recurrenceRule: ({ line }) =>
        convertIcsRecurrenceRule(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      duration: ({ line }) => ({
        ...convertIcsDuration(undefined, line),
        ...getIcsOtherParameters(line.options, []),
      }),
      organizer: ({ line }) => convertIcsOrganizer(undefined, line),
      sequence: ({ line }) =>
        convertIcsProperty(line, convertIcsInteger(undefined, line)),
      priority: ({ line }) =>
        convertIcsProperty(line, convertIcsInteger(undefined, line)),
      geo: ({ line }) => convertIcsProperty(line, convertIcsGeo(undefined, line)),
      percentComplete: ({ line }) =>
        convertIcsProperty(line, convertIcsInteger(undefined, line)),
      class: ({ line }) =>
        convertIcsProperty(line, convertIcsClass(undefined, line)),
      recurrenceId: ({ line }) =>
        convertIcsRecurrenceId(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      status: ({ line }) =>
        convertIcsProperty(line, convertIcsTodoStatus(undefined, line)),
    },
    convertArrayValues: {
      comments: ({ line }) => convertIcsText(undefined, line),
      // CONTACT, RELATED-TO and REQUEST-STATUS may occur more than once (RFC 5545 §3.8.4.2, §3.8.4.5, §3.8.8.3).
      contacts: ({ line }) => convertIcsText(undefined, line),
      relatedTo: ({ line }) => convertIcsRelatedTo(line),
      requestStatuses: ({ line }) => convertIcsRequestStatus(line),
      // IMAGE and CONFERENCE may occur more than once (RFC 7986 §5.10, §5.11).
      images: ({ line }) => convertIcsImage(line),
      conferences: ({ line }) => convertIcsConference(line),
      // RESOURCES may occur more than once, each line with its own parameters (RFC 5545 §3.8.1.10).
      resources: ({ line }) => convertIcsResources(line),
      // ATTACH may appear more than once (RFC 5545 §3.8.1.1).
      attachments: ({ line }) => convertIcsAttachment(undefined, line),
      // CATEGORIES may appear more than once; every line is kept with its own LANGUAGE (RFC 5545 §3.8.1.2)
      categories: ({ line }) => convertIcsCategories(line),
      attendees: ({ line }) => convertIcsAttendee(undefined, line),
      exceptionDates: ({ line }) =>
        convertIcsExceptionDates(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      // RDATE may occur several times, each line with a list of values (RFC 5545 §3.8.5.2).
      recurrenceDates: ({ line }) =>
        convertIcsRecurrenceDates(undefined, line, {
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
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
