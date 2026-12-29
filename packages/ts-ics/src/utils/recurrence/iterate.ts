import type { IcsRecurrenceRule, IcsRecurrenceRuleFrequency } from "@/types";

import { addUtcDays, addUtcMonths } from "./utc";

const SECOND_MILLISECONDS = 1000;

const addMilliseconds = (date: Date, amount: number) =>
  new Date(date.getTime() + amount);

// Days, months and years are added on the UTC fields, the wall clock of the recurrence (#346).
const addByFrequency: Record<
  IcsRecurrenceRuleFrequency,
  (date: Date, amount: number) => Date
> = {
  SECONDLY: (date, amount) => addMilliseconds(date, amount * SECOND_MILLISECONDS),
  MINUTELY: (date, amount) =>
    addMilliseconds(date, amount * 60 * SECOND_MILLISECONDS),
  HOURLY: (date, amount) =>
    addMilliseconds(date, amount * 60 * 60 * SECOND_MILLISECONDS),
  DAILY: addUtcDays,
  WEEKLY: (date, amount) => addUtcDays(date, amount * 7),
  MONTHLY: addUtcMonths,
  YEARLY: (date, amount) => addUtcMonths(date, amount * 12),
};

// Liefert den Startzeitpunkt jeder Periode, beginnend mit `start`. Der erste Wert nach `end` wird noch geliefert, da seine Periode in den Zeitraum hineinreichen kann.
export function* iterateBase(
  rule: IcsRecurrenceRule,
  { start, end }: { start: Date; end: Date }
): Generator<Date> {
  let date = start;
  yield date;

  if (!rule.frequency) return;

  const add = addByFrequency[rule.frequency];
  const interval = rule.interval || 1;

  while (date < end) {
    date = add(date, interval);
    yield date;
  }
}
