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

  const offsetTo = rawTimezonePropString
    .split(/TZOFFSETTO:/i)[1]
    .split(BREAK_REGEX)[0];

  return _convertIcsComponent(schema, rawTimezonePropString, {
    icsComponent: type,
    objectKeyMap: VTIMEZONE_PROP_TO_OBJECT_KEYS,
    defaultValues: { type },
    convertValues: {
      start: ({ line }) =>
        convertIcsLocalOnlyDateTime(undefined, line, offsetTo),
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
