import { getDate } from "date-fns/getDate";
import { getDaysInMonth } from "date-fns/getDaysInMonth";
import { setDate } from "date-fns/setDate";
import { setMonth } from "date-fns/setMonth";

import type { IcsRecurrenceRule } from "@/types";

import { resolveOrdinal } from "./ordinal";

export const iterateByMonthDay = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byMonthday: NonNullable<IcsRecurrenceRule["byMonthday"]>
): Date[][] => {
  // Nach BYWEEKNO und BYYEARDAY schränkt BYMONTHDAY die Tage nur noch ein.
  const isExpandedInYear =
    rule.frequency === "YEARLY" && !rule.byWeekNo && !rule.byYearday;

  if (isExpandedInYear || rule.frequency === "MONTHLY") {
    // Ohne BYMONTH gilt BYMONTHDAY für jeden Monat des Jahres.
    const getMonths = (date: Date) =>
      isExpandedInYear && !rule.byMonth
        ? Array.from({ length: 12 }, (_, month) => setMonth(date, month))
        : [date];

    return dateGroups.map((dates) =>
      dates.flatMap(getMonths).flatMap((date) => {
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
