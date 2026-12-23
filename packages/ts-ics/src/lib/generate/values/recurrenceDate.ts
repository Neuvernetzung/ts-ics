import type { DateObjectTzProps, TimezoneOptions } from "@/types";
import type { IcsRecurrenceDate } from "@/types/values/recurrenceDate";
import { isTimezoneResolvable } from "@/utils";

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

  const { local } = recurrenceDate;

  // RFC 5545 §3.2.19: only write a TZID that resolves to a VTIMEZONE or an IANA timezone (#275).
  const tzid =
    local && isTimezoneResolvable(local.date, local.timezone, options?.timezones)
      ? local.timezone
      : undefined;

  const generateDateTime = (date: Date, dateLocal?: DateObjectTzProps) =>
    dateLocal
      ? generateIcsLocalDateTime(dateLocal, options?.timezones, {
          onUnknownTimezone: options?.onUnknownTimezone,
        })
      : generateIcsUtcDateTime(date);

  const start = generateDateTime(recurrenceDate.date, local);

  const end = recurrenceDate.end
    ? generateDateTime(recurrenceDate.end.date, recurrenceDate.end.local)
    : generateIcsDuration(recurrenceDate.duration);

  // A period without an end or a non-empty duration cannot be written (RFC 5545 §3.3.9).
  if (!end) return "";

  const icsOptions = generateIcsOptions(
    [
      { key: "VALUE", value: "PERIOD" },
      tzid && { key: "TZID", value: tzid },
      ...getIcsOtherParameterOptions(recurrenceDate),
    ].filter((v) => !!v)
  );

  return generateIcsLine(key, `${start}/${end}`, icsOptions);
};
