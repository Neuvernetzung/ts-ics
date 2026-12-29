import { getDate } from "date-fns/getDate";
import { getDay } from "date-fns/getDay";
import { getMonth } from "date-fns/getMonth";

import { type IcsRecurrenceRule, weekDays } from "@/types";

/**
 * Adds the day (and month) of DTSTART to a `MONTHLY` or `YEARLY` rule that does not set it: "Information,
 * not contained in the rule, necessary to determine the various recurrence instance start time and
 * dates are derived from the Start Time (DTSTART)" (RFC 5545 §3.3.10).
 *
 * As a `BY*` part, a day the month does not have is skipped instead of clamped to its end (#348).
 */
export const completeRule = (
  rule: IcsRecurrenceRule,
  start: Date
): IcsRecurrenceRule => {
  const isYearly = rule.frequency === "YEARLY";

  if (!isYearly && rule.frequency !== "MONTHLY") return rule;
  if (rule.byDay || rule.byMonthday || (isYearly && rule.byYearday))
    return rule;

  if (isYearly && rule.byWeekNo)
    return { ...rule, byDay: [{ day: weekDays[getDay(start)] }] };

  return {
    ...rule,
    byMonthday: [getDate(start)],
    byMonth: rule.byMonth ?? (isYearly ? [getMonth(start)] : undefined),
  };
};
