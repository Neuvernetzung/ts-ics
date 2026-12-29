import { compareAsc } from "date-fns/compareAsc";

import type { IcsRecurrenceRule, WeekDayNumber } from "@/types";

import { completeRule } from "../completeRule";
import { iterateByDay } from "./day";
import { iterateByHour } from "./hour";
import { iterateByMinute } from "./minute";
import { isMonthCheckedOnDays, iterateByMonth } from "./month";
import { iterateByMonthDay } from "./monthDay";
import { iterateBySecond } from "./second";
import { iterateBySetPos } from "./setPos";
import { iterateByWeekNo } from "./weekNo";
import { iterateByYearDay } from "./yearDay";

export const iterateBy = (
  givenRule: IcsRecurrenceRule,
  options: { start: Date; weekStartsOn: WeekDayNumber },
  dateGroups: Date[][]
): Date[][] => {
  const rule = completeRule(givenRule, options.start);
  let extendedDateGroups = dateGroups;

  if (rule.byMonth && !isMonthCheckedOnDays(rule)) {
    extendedDateGroups = iterateByMonth(rule, extendedDateGroups, rule.byMonth);
  }

  if (rule.byWeekNo) {
    extendedDateGroups = iterateByWeekNo(
      rule,
      extendedDateGroups,
      rule.byWeekNo,
      options.weekStartsOn
    );
  }

  if (rule.byYearday) {
    extendedDateGroups = iterateByYearDay(
      rule,
      extendedDateGroups,
      rule.byYearday
    );
  }

  if (rule.byMonthday) {
    extendedDateGroups = iterateByMonthDay(
      rule,
      extendedDateGroups,
      rule.byMonthday
    );
  }

  if (rule.byDay) {
    extendedDateGroups = iterateByDay(
      rule,
      extendedDateGroups,
      rule.byDay,
      options.weekStartsOn
    );
  }

  if (rule.byMonth && isMonthCheckedOnDays(rule)) {
    extendedDateGroups = iterateByMonth(rule, extendedDateGroups, rule.byMonth);
  }

  if (rule.byHour) {
    extendedDateGroups = iterateByHour(rule, extendedDateGroups, rule.byHour);
  }

  if (rule.byMinute) {
    extendedDateGroups = iterateByMinute(
      rule,
      extendedDateGroups,
      rule.byMinute
    );
  }

  if (rule.bySecond) {
    extendedDateGroups = iterateBySecond(
      rule,
      extendedDateGroups,
      rule.bySecond
    );
  }

  if (rule.bySetPos) {
    extendedDateGroups = iterateBySetPos(
      givenRule,
      extendedDateGroups,
      rule.bySetPos
    );
  }

  return extendedDateGroups.map((dates) => dates.sort(compareAsc));
};
