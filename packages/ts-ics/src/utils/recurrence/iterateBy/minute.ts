import type { IcsRecurrenceRule } from "@/types";

import { setUtcMinutes } from "../utc";

export const iterateByMinute = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byMinute: NonNullable<IcsRecurrenceRule["byMinute"]>
): Date[][] => {
  if (
    rule.frequency === "YEARLY" ||
    rule.frequency === "MONTHLY" ||
    rule.frequency === "WEEKLY" ||
    rule.frequency === "DAILY" ||
    rule.frequency === "HOURLY"
  ) {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => byMinute.map((minute) => setUtcMinutes(date, minute)))
    );
  }

  return dateGroups.map((dates) =>
    dates.filter((date) => byMinute.includes(date.getUTCMinutes()))
  );
};
