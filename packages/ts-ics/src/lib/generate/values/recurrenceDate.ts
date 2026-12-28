import type { TimezoneOptions } from "@/types";
import type { IcsRecurrenceDate } from "@/types/values/recurrenceDate";

import { generateIcsLocalDateTime, generateIcsUtcDateTime } from "./date";
import { generateIcsDuration } from "./duration";
import { generateIcsTimeStamp } from "./timeStamp";
import { generateIcsLine } from "../utils/addLine";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsOptions } from "../utils/generateOptions";

type GenerateIcsRecurrenceDateOptions = TimezoneOptions;

/** Generates one RDATE line for a DATE, DATE-TIME or PERIOD value (RFC 5545 §3.8.5.2). */
export const generateIcsRecurrenceDate = (
  recurrenceDate: IcsRecurrenceDate,
  key: string,
  options?: GenerateIcsRecurrenceDateOptions
) => {
  if (recurrenceDate.type !== "PERIOD")
    return generateIcsTimeStamp(key, recurrenceDate, undefined, options);

  const { timezone } = recurrenceDate;

  // One TZID per RDATE line applies to the start and end of every period (RFC 5545 §3.8.5.2).
  const generateDateTime = (date: Date) =>
    timezone
      ? generateIcsLocalDateTime(date, timezone, options?.timezones, {
          onUnknownTimezone: options?.onUnknownTimezone,
        })
      : { value: generateIcsUtcDateTime(date) };

  const start = generateDateTime(recurrenceDate.date);

  const end = recurrenceDate.end
    ? generateDateTime(recurrenceDate.end).value
    : generateIcsDuration(recurrenceDate.duration);

  // A period without an end or a non-empty duration cannot be written (RFC 5545 §3.3.9).
  if (!end) return "";

  // RFC 5545 §3.2.19: only a TZID that resolves to a VTIMEZONE or an IANA timezone is written (#275).
  const icsOptions = generateIcsOptions(
    [
      { key: "VALUE", value: "PERIOD" },
      start.tzid && { key: "TZID", value: start.tzid },
      ...getIcsOtherParameterOptions(recurrenceDate),
    ].filter((v) => !!v)
  );

  return generateIcsLine(key, `${start.value}/${end}`, icsOptions);
};
