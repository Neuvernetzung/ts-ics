import { addMilliseconds } from "date-fns";

import type {
  ConvertTimeStamp,
  IcsDateObject,
  Line,
  ParseTimeStampOptions,
} from "@/types";
import type { DateObjectType } from "@/types/values/date";

import { convertIcsDateTime, convertIcsDate } from "./date";
import {
  createUnknownTimezoneError,
  FLOATING_TZOFFSET,
  getTimezoneObjectOffset,
} from "@/utils/timezone/getTimezone";
import { getLineOptionValue } from "../utils/options";
import { standardValidate } from "../utils/standardValidate";
import { getIcsOtherParameters } from "../utils/otherParameters";

// Parameters read into typed fields; all others are kept as other parameters.
const DATE_OBJECT_PARAMETERS = ["TZID", "VALUE"] as const;

/** Converts the value and its `VALUE`/`TZID` parameters, without other parameters. */
export const convertIcsDateObject = (
  line: Line,
  options?: ParseTimeStampOptions
): IcsDateObject => {
  const valueType = getLineOptionValue(line.options, "VALUE") as
    | DateObjectType
    | undefined;

  if (valueType === "DATE")
    return {
      date: convertIcsDate(undefined, line),
      type: valueType,
    };

  const type: DateObjectType = valueType || "DATE-TIME";

  const dateTime = convertIcsDateTime(undefined, line);

  const tzid = getLineOptionValue(line.options, "TZID");

  if (!tzid)
    return {
      date: dateTime,
      type,
    };

  const timezone = getTimezoneObjectOffset(dateTime, tzid, options?.timezones);

  if (!timezone) {
    // TZID is neither a VTIMEZONE nor an IANA timezone (#275).
    if (options?.onUnknownTimezone === "throw")
      throw createUnknownTimezoneError(tzid);

    // Floating time: keep the wall clock as UTC fields and the TZID, never use the process timezone.
    return {
      date: dateTime,
      type,
      local: {
        date: dateTime,
        timezone: tzid,
        tzoffset: FLOATING_TZOFFSET,
      },
    };
  }

  return {
    date: addMilliseconds(dateTime, -timezone.milliseconds),
    type,
    local: {
      date: dateTime,
      timezone: tzid,
      tzoffset: timezone.offset,
    },
  };
};

export const convertIcsTimeStamp: ConvertTimeStamp = (
  schema,
  line,
  options
) => {
  return standardValidate(schema, {
    ...convertIcsDateObject(line, options),
    ...getIcsOtherParameters(line.options, DATE_OBJECT_PARAMETERS),
  });
};
