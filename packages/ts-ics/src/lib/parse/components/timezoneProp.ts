import { VTIMEZONE_PROP_TO_OBJECT_KEYS } from "@/constants/keys/timezoneProp";
import {
  type IcsTimezonePropType,
  TIMEZONE_PROP_COMPONENTS,
  type ConvertTimezoneProp,
} from "@/types/components/timezoneProp";

import { convertIcsLocalOnlyDateTime } from "../values/date";
import { convertIcsRecurrenceRule } from "../values/recurrenceRule";
import { convertIcsTimeStamp } from "../values/timeStamp";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { BREAK_REGEX } from "@/constants";
import { splitLines } from "../utils/splitLines";
import { getLine } from "../utils/line";

const UTC_OFFSET_REGEX = /^[+-]\d{4}(\d{2})?$/;

/**
 * Reads `TZOFFSETFROM` through the line parser, so parameters and any case are allowed.
 * It is combined with `DTSTART` to define the onset of the sub-component (RFC 5545 §3.6.5, §3.8.3.3).
 */
const getIcsTimezonePropOffsetFrom = (
  rawTimezonePropString: string,
  type: IcsTimezonePropType
) => {
  for (const lineString of splitLines(rawTimezonePropString)) {
    const { property, line } = getLine(lineString);
    if (property !== "TZOFFSETFROM") continue;

    const offset = line.value.trim();
    if (!UTC_OFFSET_REGEX.test(offset))
      throw new Error(
        `Invalid TZOFFSETFROM "${line.value}" in ${type}: expected a UTC offset like "+0100" (RFC 5545 §3.3.14).`
      );

    return offset;
  }

  throw new Error(
    `Missing TZOFFSETFROM in ${type}: it is required to resolve DTSTART (RFC 5545 §3.6.5).`
  );
};

export const convertIcsTimezoneProp = <T extends NonStandardValuesGeneric>(
  ...args: Parameters<ConvertTimezoneProp<T>>
): ReturnType<ConvertTimezoneProp<T>> => {
  const [schema, rawTimezonePropString, options] = args;

  // Component and property names are case-insensitive (RFC 5545 3.1).
  const rawType = rawTimezonePropString
    .split(/BEGIN:/i)[1]
    .split(BREAK_REGEX)[0]
    .toUpperCase();

  const type = TIMEZONE_PROP_COMPONENTS.includes(rawType as IcsTimezonePropType)
    ? (rawType as IcsTimezonePropType)
    : "STANDARD";

  return _convertIcsComponent(schema, rawTimezonePropString, {
    icsComponent: type,
    objectKeyMap: VTIMEZONE_PROP_TO_OBJECT_KEYS,
    defaultValues: { type },
    convertValues: {
      // The onset is DTSTART read in the offset in use before it, TZOFFSETFROM (RFC 5545 §3.6.5).
      start: ({ line }) =>
        convertIcsLocalOnlyDateTime(
          undefined,
          line,
          getIcsTimezonePropOffsetFrom(rawTimezonePropString, type)
        ),
      recurrenceRule: ({ line }) =>
        convertIcsRecurrenceRule(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
      recurrenceDate: ({ line }) =>
        convertIcsTimeStamp(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
