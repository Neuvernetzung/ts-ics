import type { IcsRecurrenceRule } from "@/types";

import { getUtcDayOfYear, getUtcDaysInYear, setUtcDayOfYear } from "../utc";

// Resolves negative values from the end of the year (-1 = last day) and returns `undefined` for a day the year does not have (e.g. 366 in a common year).
const resolveYearDay = (day: number, daysInYear: number) => {
  const resolved = day < 0 ? daysInYear + day + 1 : day;
  if (resolved < 1 || resolved > daysInYear) return undefined;
  return resolved;
};

export const iterateByYearDay = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byYearday: NonNullable<IcsRecurrenceRule["byYearday"]>
): Date[][] => {
  if (rule.frequency === "YEARLY") {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => {
        const daysInYear = getUtcDaysInYear(date.getUTCFullYear());

        return byYearday.flatMap((day) => {
          const resolved = resolveYearDay(day, daysInYear);
          return resolved === undefined ? [] : [setUtcDayOfYear(date, resolved)];
        });
      })
    );
  }

  if (
    rule.frequency === "MONTHLY" ||
    rule.frequency === "WEEKLY" ||
    rule.frequency === "DAILY"
  )
    return dateGroups; // Nicht verfügbar für Monthly, Weekly und Daily

  return dateGroups.map((dates) =>
    dates.filter((date) => {
      const daysInYear = getUtcDaysInYear(date.getUTCFullYear());
      return byYearday.some(
        (day) => resolveYearDay(day, daysInYear) === getUtcDayOfYear(date)
      );
    })
  );
};
