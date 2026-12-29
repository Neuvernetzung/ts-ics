import { getMonth } from "date-fns/getMonth";
import { setMonth } from "date-fns/setMonth";

import type { IcsRecurrenceRule } from "@/types";

/**
 * Whether BYMONTH has to be checked on the resulting days: a week can reach into another month, and
 * BYWEEKNO and BYYEARDAY select their days from the whole year.
 */
export const isMonthCheckedOnDays = (rule: IcsRecurrenceRule) =>
  rule.frequency === "WEEKLY" ||
  (rule.frequency === "YEARLY" && !!(rule.byWeekNo || rule.byYearday));

export const iterateByMonth = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byMonth: NonNullable<IcsRecurrenceRule["byMonth"]>
): Date[][] => {
  if (rule.frequency === "YEARLY" && !isMonthCheckedOnDays(rule)) {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => byMonth.map((month) => setMonth(date, month)))
    );
  }

  return dateGroups.map((dates) =>
    dates.filter((date) => byMonth.includes(getMonth(date)))
  );
};
