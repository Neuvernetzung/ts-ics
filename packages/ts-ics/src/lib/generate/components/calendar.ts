import {
  VCALENDAR_NAME_FALLBACK_KEY,
  VCALENDAR_OBJECT_KEY,
  VCALENDAR_TO_KEYS,
} from "@/constants/keys";
import type { IcsCalendar } from "@/types";

import { generateIcsEvent } from "./event";
import { generateIcsTimezone } from "./timezone";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { generateIcsTodo } from "./todo";
import { generateIcsJournal } from "./journal";
import { generateIcsFreeBusy } from "./freebusy";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";
import { generateIcsText } from "../values/text";
import { generateIcsCategories } from "../values/categories";
import { generateIcsTimeStamp } from "../values/timeStamp";
import { generateIcsProperty } from "../values/property";
import { generateIcsDuration } from "../values/duration";
import { generateIcsImage } from "../values/image";
import { generateIcsLine } from "../utils/addLine";
import { escapeTextString } from "../utils/escapeText";

export const generateIcsCalendar = <T extends NonStandardValuesGeneric>(
  calendar: IcsCalendar,
  options?: Pick<
    GenerateIcsComponentProps<IcsCalendar, T>,
    "nonStandard" | "onUnknownTimezone"
  >
) =>
  _generateIcsComponent(calendar, {
    icsComponent: VCALENDAR_OBJECT_KEY,
    icsKeyMap: VCALENDAR_TO_KEYS,
    generateValues: {
      // LAST-MODIFIED is a UTC DATE-TIME (RFC 7986 §5.4).
      lastModified: ({ icsKey, value }) =>
        generateIcsTimeStamp(icsKey, value, undefined, { forceUtc: true }),
      // REFRESH-INTERVAL requires `VALUE=DURATION` (RFC 7986 §5.7).
      refreshInterval: ({ icsKey, value }) =>
        generateIcsProperty(icsKey, value, generateIcsDuration(value), [
          { key: "VALUE", value: "DURATION" },
        ]),
    },
    generateArrayValues: {
      names: ({ icsKey, value }) => {
        const line = generateIcsText(icsKey, value);

        // Clients without RFC 7986 support only know X-WR-CALNAME, so the first name is written there too.
        if (value !== calendar.names?.[0]) return line;

        return `${line}${generateIcsLine(
          VCALENDAR_NAME_FALLBACK_KEY,
          escapeTextString(value.value)
        )}`;
      },
      descriptions: ({ icsKey, value }) => generateIcsText(icsKey, value),
      categories: ({ icsKey, value }) => generateIcsCategories(icsKey, value),
      images: ({ icsKey, value }) => generateIcsImage(icsKey, value),
    },
    childComponents: {
      timezones: (timezone) =>
        generateIcsTimezone(timezone, {
          nonStandard: options?.nonStandard,
          skipFormatLines: true,
        }),
      events: (event) =>
        generateIcsEvent(event, {
          skipFormatLines: true,
          timezones: calendar.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          nonStandard: options?.nonStandard,
        }),
      todos: (todo) =>
        generateIcsTodo(todo, {
          skipFormatLines: true,
          timezones: calendar.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          nonStandard: options?.nonStandard,
        }),
      journals: (journal) =>
        generateIcsJournal(journal, {
          skipFormatLines: true,
          timezones: calendar.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          nonStandard: options?.nonStandard,
        }),
      freeBusy: (freeBusy) =>
        generateIcsFreeBusy(freeBusy, {
          skipFormatLines: true,
          timezones: calendar.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
          nonStandard: options?.nonStandard,
        }),
    },
    nonStandard: options?.nonStandard,
  });
