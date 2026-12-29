import type { IcsRecurrenceRule, WeekDayNumber } from "@/types";

import { setUtcWeek } from "../utc";

export const iterateByWeekNo = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byWeekNo: NonNullable<IcsRecurrenceRule["byWeekNo"]>,
  weekStartsOn: WeekDayNumber
): Date[][] => {
  if (rule.frequency === "YEARLY") {
    return dateGroups.map((dates) =>
      dates.flatMap((date) =>
        byWeekNo.map((weekNo) => setUtcWeek(date, weekNo, weekStartsOn))
      )
    );
  }

  return dateGroups; // Nicht verfügbar für alle anderen Frequencies
};
