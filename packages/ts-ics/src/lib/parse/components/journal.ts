import { convertIcsImage } from "../values/image";
import { convertIcsConference } from "../values/conference";
import { convertIcsRelatedTo } from "../values/relatedTo";
import { convertIcsRequestStatus } from "../values/requestStatus";
import { VJOURNAL_OBJECT_KEY } from "@/constants";
import { VJOURNAL_TO_OBJECT_KEYS } from "@/constants/keys/journal";
import type { ConvertJournal } from "@/types";

import { convertIcsAttendee } from "../values/attendee";
import { convertIcsOrganizer } from "../values/organizer";
import { convertIcsRecurrenceRule } from "../values/recurrenceRule";
import { convertIcsTimeStamp } from "../values/timeStamp";
import { convertIcsExceptionDates } from "../values/exceptionDate";
import { convertIcsRecurrenceDates } from "../values/recurrenceDate";
import { convertIcsRecurrenceId } from "../values/recurrenceId";
import { convertIcsClass } from "../values/class";
import { convertIcsGeo } from "../values/geo";
import { convertIcsJournalStatus } from "../values/status";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsAttachment } from "../values/attachment";
import { convertIcsProperty } from "../values/property";
import { convertIcsCategories } from "../values/categories";
import { convertIcsInteger, convertIcsText } from "../values";

export const convertIcsJournal = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertJournal<T>>
): ReturnType<ConvertJournal<T>> => {
  const [schema, input, options] = args;

  return _convertIcsComponent(schema, input, {
    icsComponent: VJOURNAL_OBJECT_KEY,
    objectKeyMap: VJOURNAL_TO_OBJECT_KEYS,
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
      summary: ({ line }) => convertIcsText(undefined, line),
      recurrenceRule: ({ line }) =>
        convertIcsRecurrenceRule(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      organizer: ({ line }) => convertIcsOrganizer(undefined, line),
      sequence: ({ line }) =>
        convertIcsProperty(line, convertIcsInteger(undefined, line)),
      geo: ({ line }) => convertIcsProperty(line, convertIcsGeo(undefined, line)),
      class: ({ line }) =>
        convertIcsProperty(line, convertIcsClass(undefined, line)),
      recurrenceId: ({ line }) =>
        convertIcsRecurrenceId(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      status: ({ line }) =>
        convertIcsProperty(line, convertIcsJournalStatus(undefined, line)),
    },
    convertArrayValues: {
      // DESCRIPTION may occur more than once only in VJOURNAL (RFC 5545 §3.8.1.5).
      descriptions: ({ line }) => convertIcsText(undefined, line),
      comments: ({ line }) => convertIcsText(undefined, line),
      // CONTACT, RELATED-TO and REQUEST-STATUS may occur more than once (RFC 5545 §3.8.4.2, §3.8.4.5, §3.8.8.3).
      contacts: ({ line }) => convertIcsText(undefined, line),
      relatedTo: ({ line }) => convertIcsRelatedTo(line),
      requestStatuses: ({ line }) => convertIcsRequestStatus(line),
      // IMAGE and CONFERENCE may occur more than once (RFC 7986 §5.10, §5.11).
      images: ({ line }) => convertIcsImage(line),
      conferences: ({ line }) => convertIcsConference(line),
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
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
