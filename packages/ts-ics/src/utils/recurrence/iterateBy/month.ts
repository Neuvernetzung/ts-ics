import type { IcsRecurrenceRule } from "@/types";

import { setUtcMonth } from "../utc";

export const iterateByMonth = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byMonth: NonNullable<IcsRecurrenceRule["byMonth"]>
): Date[][] => {
  if (rule.frequency === "YEARLY") {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => byMonth.map((month) => setUtcMonth(date, month)))
    );
  }

  return dateGroups.map((dates) =>
    dates.filter((date) => byMonth.includes(date.getUTCMonth()))
  );
};
