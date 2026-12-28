import { EQUAL_SIGN, SEMICOLON } from "@/constants";
import type { IcsRecurrenceRule } from "@/types";

import { generateIcsLine } from "../utils/addLine";
import {
  generateIcsOptions,
  type GenerateIcsOptionsProps,
} from "../utils/generateOptions";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsWeekdayNumber } from "../values/weekdayNumber";
import { generateIcsDate, generateIcsUtcDateTime } from "./date";

// RRULE parts belong to the RECUR property value, not to the parameters,
// so they must not be escaped or quoted like parameter values.
const generateRecurParts = (parts: GenerateIcsOptionsProps) =>
  parts.map((part) => `${part.key}${EQUAL_SIGN}${part.value}`).join(SEMICOLON);

export const generateIcsRecurrenceRule = (value: IcsRecurrenceRule) => {
  let icsString = "";

  const options = generateRecurParts(
    [
      value.frequency && { key: "FREQ", value: value.frequency },
      value.byDay && {
        key: "BYDAY",
        value: value.byDay.map((v) => generateIcsWeekdayNumber(v)).join(","),
      },
      value.byHour && { key: "BYHOUR", value: value.byHour.join(",") },
      value.byMinute && { key: "BYMINUTE", value: value.byMinute.join(",") },
      value.byMonth && {
        key: "BYMONTH",
        value: value.byMonth.map((v) => v + 1).join(","), // Javascript Monat fängt bei 0 an, ICS byMonth bei 1
      },
      value.byMonthday && {
        key: "BYMONTHDAY",
        value: value.byMonthday.join(","),
      },
      value.bySecond && { key: "BYSECOND", value: value.bySecond.join(",") },
      value.bySetPos && { key: "BYSETPOS", value: value.bySetPos.join(",") },
      value.byWeekNo && { key: "BYWEEKNO", value: value.byWeekNo.join(",") },
      value.byYearday && { key: "BYYEARDAY", value: value.byYearday.join(",") },
      value.count && { key: "COUNT", value: value.count.toString() },
      value.interval && { key: "INTERVAL", value: value.interval.toString() },
      value.until && {
        key: "UNTIL",
        value:
          value.until.type === "DATE"
            ? generateIcsDate(value.until.date)
            : // A DATE-TIME UNTIL is written in UTC (RFC 5545 §3.3.10).
              generateIcsUtcDateTime(value.until.date),
      },
      value.workweekStart && { key: "WKST", value: value.workweekStart },
    ].filter((v) => !!v),
  );

  icsString += generateIcsLine(
    "RRULE",
    options,
    generateIcsOptions(getIcsOtherParameterOptions(value)),
  );

  return icsString;
};
