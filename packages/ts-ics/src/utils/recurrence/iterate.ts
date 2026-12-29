import { addDays } from "date-fns/addDays";
import { addHours } from "date-fns/addHours";
import { addMinutes } from "date-fns/addMinutes";
import { addMonths } from "date-fns/addMonths";
import { addSeconds } from "date-fns/addSeconds";
import { addWeeks } from "date-fns/addWeeks";
import { addYears } from "date-fns/addYears";
import { setDate } from "date-fns/setDate";
import { setDayOfYear } from "date-fns/setDayOfYear";

import type { IcsRecurrenceRule, IcsRecurrenceRuleFrequency } from "@/types";

const addByFrequency: Record<
  IcsRecurrenceRuleFrequency,
  (date: Date, amount: number) => Date
> = {
  SECONDLY: addSeconds,
  MINUTELY: addMinutes,
  HOURLY: addHours,
  DAILY: addDays,
  WEEKLY: addWeeks,
  MONTHLY: addMonths,
  YEARLY: addYears,
};

// Monate und Jahre beginnen am Ersten, damit das Addieren nie auf das Monatsende gekürzt wird. Den Tag setzen die BY*-Regeln (siehe `completeRule`).
const getFirstPeriod = (rule: IcsRecurrenceRule, start: Date) => {
  if (rule.frequency === "YEARLY") return setDayOfYear(start, 1);
  if (rule.frequency === "MONTHLY") return setDate(start, 1);
  return start;
};

// Liefert den Anker jeder Periode mit der Uhrzeit von `start`, beginnend mit der Periode, in der `start` liegt. Der erste Wert nach dem Ende wird noch geliefert, da seine Periode in den Zeitraum hineinreichen kann.
export function* iterateBase(
  rule: IcsRecurrenceRule,
  start: Date,
  isBeforeEnd: (date: Date) => boolean
): Generator<Date> {
  const first = getFirstPeriod(rule, start);
  let date = first;
  yield date;

  if (!rule.frequency) return;

  const add = addByFrequency[rule.frequency];
  const interval = rule.interval || 1;

  for (let n = 1; isBeforeEnd(date); n++) {
    date = add(first, n * interval);
    yield date;
  }
}
