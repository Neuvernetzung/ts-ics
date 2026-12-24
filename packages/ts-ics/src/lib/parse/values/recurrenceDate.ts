import type {
  ConvertRecurrenceDates,
  IcsRecurrenceDate,
} from "@/types/values/recurrenceDate";
import { convertIcsDateObject } from "./timeStamp";
import { convertIcsDuration } from "./duration";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters.
const RECURRENCE_DATE_PARAMETERS = ["TZID", "VALUE"] as const;

/**
 * Converts every value of one RDATE line: a comma-separated list of DATE, DATE-TIME or, with
 * `VALUE=PERIOD`, PERIOD values (RFC 5545 §3.8.5.2). Each value keeps the parameters of its line.
 */
export const convertIcsRecurrenceDates: ConvertRecurrenceDates = (
  schema,
  line,
  options
) => {
  const otherParameters = getIcsOtherParameters(
    line.options,
    RECURRENCE_DATE_PARAMETERS
  );

  const isPeriod =
    getLineOptionValue(line.options, "VALUE")?.toUpperCase() === "PERIOD";

  // The start and end of a period are DATE-TIMEs in the line's only TZID (RFC 5545 §3.8.5.2).
  const { VALUE: _value, ...dateTimeOptions } = line.options ?? {};

  const values = line.value.split(",").map((value): IcsRecurrenceDate => {
    if (!isPeriod)
      return {
        ...convertIcsDateObject({ value, options: line.options }, options),
        ...otherParameters,
      };

    const [startValue, endOrDuration = ""] = value.split("/");

    const { date, timezone, floating } = convertIcsDateObject(
      { value: startValue, options: dateTimeOptions },
      options
    );

    const start = {
      type: "PERIOD" as const,
      date,
      ...(timezone && { timezone }),
      ...(floating && { floating }),
    };

    if (/^[+-]?P/.test(endOrDuration))
      return {
        ...start,
        duration: convertIcsDuration(undefined, { value: endOrDuration }),
        ...otherParameters,
      };

    const end = convertIcsDateObject(
      { value: endOrDuration, options: dateTimeOptions },
      options
    );

    return {
      ...start,
      end: end.date,
      ...otherParameters,
    };
  });

  return standardValidate(schema, values);
};
