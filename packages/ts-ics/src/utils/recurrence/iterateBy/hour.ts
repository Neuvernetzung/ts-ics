import type { IcsRecurrenceRule } from "@/types";

import { setUtcHours } from "../utc";

export const iterateByHour = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byHour: NonNullable<IcsRecurrenceRule["byHour"]>
): Date[][] => {
  if (
    rule.frequency === "YEARLY" ||
    rule.frequency === "MONTHLY" ||
    rule.frequency === "WEEKLY" ||
    rule.frequency === "DAILY"
  ) {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => byHour.map((hour) => setUtcHours(date, hour)))
    );
  }

  return dateGroups.map((dates) =>
    dates.filter((date) => byHour.includes(date.getUTCHours()))
  );
};
