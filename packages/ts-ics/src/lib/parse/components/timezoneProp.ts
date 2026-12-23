import { VTIMEZONE_PROP_TO_OBJECT_KEYS } from "@/constants/keys/timezoneProp";
import {
  type IcsTimezonePropType,
  TIMEZONE_PROP_COMPONENTS,
  type ConvertTimezoneProp,
} from "@/types/components/timezoneProp";

import { convertIcsLocalOnlyDateTime } from "../values/date";
import { convertIcsRecurrenceRule } from "../values/recurrenceRule";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import { _convertIcsComponent } from "./_component";
import { convertIcsText } from "../values/text";
import { convertIcsProperty } from "../values/property";
import { convertIcsTimezoneName } from "../values/timezoneName";
import type { IcsComponentNode } from "@/types/parse";
import { resolveIcsComponent } from "../utils/componentTree";

const UTC_OFFSET_REGEX = /^[+-]\d{4}(\d{2})?$/;

/**
 * Reads `TZOFFSETFROM` from the parsed properties, so parameters and any case are allowed.
 * It is combined with `DTSTART` to define the onset of the sub-component (RFC 5545 §3.6.5, §3.8.3.3).
 */
const getIcsTimezonePropOffsetFrom = (
  component: IcsComponentNode,
  type: IcsTimezonePropType
) => {
  for (const { property, line } of component.properties) {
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
  const [schema, input, options] = args;

  const component = resolveIcsComponent(input, TIMEZONE_PROP_COMPONENTS);

  // The tree upper-cases component names, which are case-insensitive (RFC 5545 3.1).
  const type = TIMEZONE_PROP_COMPONENTS.includes(
    component.name as IcsTimezonePropType
  )
    ? (component.name as IcsTimezonePropType)
    : "STANDARD";

  return _convertIcsComponent(schema, component, {
    icsComponent: type,
    objectKeyMap: VTIMEZONE_PROP_TO_OBJECT_KEYS,
    defaultValues: { type },
    convertValues: {
      // The onset is DTSTART read in the offset in use before it, TZOFFSETFROM (RFC 5545 §3.6.5).
      // It must be a local DATE-TIME, so TZID and VALUE are dropped; the generator never writes them.
      start: ({ line }) =>
        convertIcsProperty(
          line,
          convertIcsLocalOnlyDateTime(
            undefined,
            line,
            getIcsTimezonePropOffsetFrom(component, type)
          ),
          ["TZID", "VALUE"]
        ),
      recurrenceRule: ({ line }) =>
        convertIcsRecurrenceRule(undefined, line, {
          timezones: options?.timezones,
          onUnknownTimezone: options?.onUnknownTimezone,
        }),
    },
    convertArrayValues: {
      // COMMENT and TZNAME may occur several times, each with its own LANGUAGE (RFC 5545 §3.6.5).
      comments: ({ line }) => convertIcsText(undefined, line),
      names: ({ line }) => convertIcsTimezoneName(line),
      // RDATE may occur several times, each with a list of local DATE-TIMEs read like DTSTART (RFC 5545 §3.6.5).
      recurrenceDates: ({ line }) =>
        line.value.split(",").map((value) =>
          convertIcsProperty(
            line,
            convertIcsLocalOnlyDateTime(
              undefined,
              { value },
              getIcsTimezonePropOffsetFrom(component, type)
            ),
            ["TZID", "VALUE"]
          )
        ),
    },
    nonStandard: options?.nonStandard,
    timezones: options?.timezones,
    onUnknownTimezone: options?.onUnknownTimezone,
  });
};
