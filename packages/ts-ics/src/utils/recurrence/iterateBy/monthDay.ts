import { getDate, getDaysInMonth, setDate } from "date-fns";

import type { IcsRecurrenceRule } from "@/types";

import { resolveOrdinal } from "./ordinal";

export const iterateByMonthDay = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byMonthday: NonNullable<IcsRecurrenceRule["byMonthday"]>
): Date[][] => {
  if (rule.frequency === "YEARLY" || rule.frequency === "MONTHLY") {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => {
        const daysInMonth = getDaysInMonth(date);

        return byMonthday.flatMap((day) => {
          const resolved = resolveOrdinal(day, daysInMonth);
          return resolved === undefined ? [] : [setDate(date, resolved)];
        });
      })
    );
  }

  if (rule.frequency === "WEEKLY") return dateGroups; // Nicht verfügbar für Weekly

  return dateGroups.map((dates) =>
    dates.filter((date) => {
      const daysInMonth = getDaysInMonth(date);
      return byMonthday.some(
        (day) => resolveOrdinal(day, daysInMonth) === getDate(date)
      );
    })
  );
};
