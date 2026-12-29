import type { IcsRecurrenceRule } from "@/types";

import { setUtcSeconds } from "../utc";

export const iterateBySecond = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  bySecond: NonNullable<IcsRecurrenceRule["bySecond"]>
): Date[][] => {
  if (
    rule.frequency === "YEARLY" ||
    rule.frequency === "MONTHLY" ||
    rule.frequency === "WEEKLY" ||
    rule.frequency === "DAILY" ||
    rule.frequency === "HOURLY" ||
    rule.frequency === "MINUTELY"
  ) {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => bySecond.map((second) => setUtcSeconds(date, second)))
    );
  }

  return dateGroups.map((dates) =>
    dates.filter((date) => bySecond.includes(date.getUTCSeconds()))
  );
};
