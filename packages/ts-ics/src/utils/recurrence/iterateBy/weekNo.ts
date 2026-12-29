import { addDays } from "date-fns/addDays";
import { addYears } from "date-fns/addYears";
import { differenceInCalendarDays } from "date-fns/differenceInCalendarDays";
import { isSameYear } from "date-fns/isSameYear";
import { setDay } from "date-fns/setDay";
import { setDayOfYear } from "date-fns/setDayOfYear";

import type { IcsRecurrenceRule, WeekDayNumber } from "@/types";

import { resolveOrdinal } from "./ordinal";

// Woche 1 ist die erste Woche mit mindestens vier Tagen im Jahr und enthält damit immer den 4. Januar.
const getFirstWeek = (date: Date, weekStartsOn: WeekDayNumber) =>
  setDay(setDayOfYear(date, 4), weekStartsOn, { weekStartsOn });

// Liefert alle Tage des Kalenderjahres, die in einer der Wochen liegen. Die ersten und letzten Tage können zu einer Woche des benachbarten Jahres gehören.
const expandInYear = (
  date: Date,
  byWeekNo: number[],
  weekStartsOn: WeekDayNumber
) =>
  [-1, 0, 1].flatMap((offset) => {
    const firstWeek = getFirstWeek(addYears(date, offset), weekStartsOn);
    const nextFirstWeek = getFirstWeek(
      addYears(date, offset + 1),
      weekStartsOn
    );
    const weeksInYear = differenceInCalendarDays(nextFirstWeek, firstWeek) / 7;

    // 53 und -1 können dieselbe Woche sein.
    const weeks = new Set(
      byWeekNo.map((weekNo) => resolveOrdinal(weekNo, weeksInYear))
    );

    return [...weeks]
      .flatMap((week) =>
        week === undefined
          ? []
          : Array.from({ length: 7 }, (_, day) =>
              addDays(firstWeek, (week - 1) * 7 + day)
            )
      )
      .filter((day) => isSameYear(day, date));
  });

export const iterateByWeekNo = (
  rule: IcsRecurrenceRule,
  dateGroups: Date[][],
  byWeekNo: NonNullable<IcsRecurrenceRule["byWeekNo"]>,
  weekStartsOn: WeekDayNumber
): Date[][] => {
  if (rule.frequency === "YEARLY") {
    return dateGroups.map((dates) =>
      dates.flatMap((date) => expandInYear(date, byWeekNo, weekStartsOn))
    );
  }

  return dateGroups; // Nicht verfügbar für alle anderen Frequencies
};
