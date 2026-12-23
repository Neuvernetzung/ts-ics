import { VJOURNAL_TO_KEYS } from "@/constants/keys/journal";

import type { IcsJournal } from "@/types";

import { generateIcsAttendee } from "../values/attendee";
import { generateIcsExceptionDate } from "../values/exceptionDate";
import { generateIcsOrganizer } from "../values/organizer";
import { generateIcsRecurrenceRule } from "../values/recurrenceRule";
import { generateIcsTimeStamp } from "../values/timeStamp";
import { generateIcsCategories } from "../values/categories";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { generateIcsRecurrenceId } from "../values/recurrenceId";
import {
  generateIcsAttachment,
  migrateIcsAttach,
} from "../values/attachment";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { VJOURNAL_OBJECT_KEY } from "@/constants";
import { generateIcsInteger } from "../values/integer";
import { generateIcsText } from "../values";

export const generateIcsJournal = <T extends NonStandardValuesGeneric>(
  journal: IcsJournal,
  options?: Pick<
    GenerateIcsComponentProps<IcsJournal, T>,
    "nonStandard" | "skipFormatLines" | "timezones" | "onUnknownTimezone"
  >
) =>
  _generateIcsComponent(migrateIcsAttach(journal), {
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
      categories: ({ icsKey, value }) => generateIcsCategories(icsKey, value),
      summary: ({ icsKey, value }) => generateIcsText(icsKey, value),
      recurrenceRule: ({ value }) => generateIcsRecurrenceRule(value),
      organizer: ({ value }) => generateIcsOrganizer(value),
      sequence: ({ icsKey, value }) => generateIcsInteger(icsKey, value),
      recurrenceId: ({ value }) =>
        generateIcsRecurrenceId(value, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    generateArrayValues: {
      descriptions: ({ icsKey, value }) => generateIcsText(icsKey, value),
      comments: ({ icsKey, value }) => generateIcsText(icsKey, value),
      attachments: ({ value }) => generateIcsAttachment(value),
      attendees: ({ value }) => generateIcsAttendee(value, "ATTENDEE"),
      exceptionDates: ({ value }) =>
        generateIcsExceptionDate(value, "EXDATE", {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    nonStandard: options?.nonStandard,
    skipFormatLines: options?.skipFormatLines,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
