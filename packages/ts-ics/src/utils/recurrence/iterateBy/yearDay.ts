import { getDayOfYear } from "date-fns/getDayOfYear";
import { getDaysInYear } from "date-fns/getDaysInYear";
import { setDayOfYear } from "date-fns/setDayOfYear";

import type { IcsRecurrenceRule } from "@/types";

import { resolveOrdinal } from "./ordinal";

export const iterateByYearDay = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byYearday: NonNullable<IcsRecurrenceRule["byYearday"]>
): Date[][] => {
  // Nach BYWEEKNO schränkt BYYEARDAY die Tage nur noch ein.
  if (rule.frequency === "YEARLY" && !rule.byWeekNo) {
    return dateGroups.map((dates) =>
      dates.flatMap((date) =>
        byYearday.flatMap((day) => {
          const resolved = resolveOrdinal(day, getDaysInYear(date));
          return resolved === undefined ? [] : [setDayOfYear(date, resolved)];
        })
      )
    );
  }

  if (
    rule.frequency === "MONTHLY" ||
    rule.frequency === "WEEKLY" ||
    rule.frequency === "DAILY"
  )
    return dateGroups; // Nicht verfügbar für Monthly, Weekly und Daily

  return dateGroups.map((dates) =>
    dates.filter((date) =>
      byYearday.some(
        (day) => resolveOrdinal(day, getDaysInYear(date)) === getDayOfYear(date)
      )
    )
  );
};
