import { generateIcsImage } from "../values/image";
import { generateIcsConference } from "../values/conference";
import { generateIcsRelatedTo } from "../values/relatedTo";
import { generateIcsRequestStatus } from "../values/requestStatus";
import { VJOURNAL_TO_KEYS } from "@/constants/keys/journal";

import type { IcsJournal } from "@/types";

import { generateIcsAttendee } from "../values/attendee";
import { generateIcsExceptionDate } from "../values/exceptionDate";
import { generateIcsRecurrenceDate } from "../values/recurrenceDate";
import { generateIcsOrganizer } from "../values/organizer";
import { generateIcsRecurrenceRule } from "../values/recurrenceRule";
import { generateIcsTimeStamp } from "../values/timeStamp";
import { generateIcsCategories } from "../values/categories";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { generateIcsRecurrenceId } from "../values/recurrenceId";
import { generateIcsAttachment } from "../values/attachment";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { VJOURNAL_OBJECT_KEY } from "@/constants";
import { generateIcsInteger } from "../values/integer";
import { generateIcsGeo } from "../values/geo";
import { generateIcsText } from "../values";

export const generateIcsJournal = <T extends NonStandardValuesGeneric>(
  journal: IcsJournal,
  options?: Pick<
    GenerateIcsComponentProps<IcsJournal, T>,
    "nonStandard" | "skipFormatLines" | "timezones" | "onUnknownTimezone"
  >
) =>
  _generateIcsComponent(journal, {
    icsComponent: VJOURNAL_OBJECT_KEY,
    icsKeyMap: VJOURNAL_TO_KEYS,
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
      created: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          forceUtc: true,
        }),
      lastModified: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          forceUtc: true,
        }),
      summary: ({ icsKey, value }) => generateIcsText(icsKey, value),
      recurrenceRule: ({ value }) => generateIcsRecurrenceRule(value),
      organizer: ({ value }) => generateIcsOrganizer(value),
      sequence: ({ icsKey, value }) => generateIcsInteger(icsKey, value),
      geo: ({ icsKey, value }) => generateIcsGeo(icsKey, value),
      recurrenceId: ({ value }) =>
        generateIcsRecurrenceId(value, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    generateArrayValues: {
      // One line per entry, each with its own LANGUAGE (RFC 5545 §3.8.1.2).
      categories: ({ icsKey, value }) => generateIcsCategories(icsKey, value),
      descriptions: ({ icsKey, value }) => generateIcsText(icsKey, value),
      comments: ({ icsKey, value }) => generateIcsText(icsKey, value),
      contacts: ({ icsKey, value }) => generateIcsText(icsKey, value),
      relatedTo: ({ icsKey, value }) => generateIcsRelatedTo(icsKey, value),
      requestStatuses: ({ icsKey, value }) =>
        generateIcsRequestStatus(icsKey, value),
      images: ({ icsKey, value }) => generateIcsImage(icsKey, value),
      conferences: ({ icsKey, value }) => generateIcsConference(icsKey, value),
      attachments: ({ value }) => generateIcsAttachment(value),
      attendees: ({ value }) => generateIcsAttendee(value, "ATTENDEE"),
      exceptionDates: ({ value }) =>
        generateIcsExceptionDate(value, "EXDATE", {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      recurrenceDates: ({ icsKey, value }) =>
        generateIcsRecurrenceDate(value, icsKey, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    nonStandard: options?.nonStandard,
    skipFormatLines: options?.skipFormatLines,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
