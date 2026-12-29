import { UTCDateMini } from "@date-fns/utc";

import type { IcsRecurrenceRule, WeekDayNumber } from "@/types";
import { weekDays } from "@/types";

import { iterateBase } from "./iterate";
import { iterateBy } from "./iterateBy";

/** Converts between instants and the wall clock a rule is expanded on, given as UTC fields. */
export type WallClock = {
  toLocal: (date: Date) => Date;
  toUtc: (local: Date) => Date;
};

export const UTC_WALL_CLOCK: WallClock = {
  toLocal: (date) => date,
  toUtc: (local) => local,
};

/**
 * Occurrences of `rule` from `start` up to `UNTIL` or `end`, expanded on `wallClock`. `start`, `end` and
 * the occurrences are instants.
 *
 * The rule is expanded with a `UTCDateMini`: date-fns keeps the type of the dates it is given and so
 * works on the UTC fields instead of the timezone of the process (#346).
 */
export const expandOnWallClock = (
  rule: IcsRecurrenceRule,
  { start, end }: { start: Date; end: Date },
  { toLocal, toUtc }: WallClock
): Date[] => {
  const weekStartsOn = ((rule.workweekStart
    ? weekDays.indexOf(rule.workweekStart)
    : 1) % 7) as WeekDayNumber;

  const startTime = start.getTime();
  const endTime = Math.max((rule.until?.date || end).getTime(), startTime);
  const localStart = new UTCDateMini(toLocal(start).getTime());

  // `start` stays the given instant, also in the second pass of a wall clock that occurs twice.
  const toTime = (local: Date) =>
    local.getTime() === localStart.getTime()
      ? startTime
      : toUtc(local).getTime();

  // Two wall clocks around a gap can be the same instant, which is one occurrence.
  const times = new Set<number>();
  const isComplete = () => !!rule.count && times.size >= rule.count;

  // Periode für Periode erweitern und filtern, damit COUNT erst nach den BY*-Regeln greift.
  for (const date of iterateBase(rule, localStart, (d) => toTime(d) < endTime)) {
    const [locals] = iterateBy(
      rule,
      { start: localStart, weekStartsOn },
      [[date]]
    );

    for (const local of locals) {
      const time = toTime(local);

      if (time >= startTime && time <= endTime && !isComplete())
        times.add(time);
    }

    if (isComplete()) break;
  }

  return [...times].sort((a, b) => a - b).map((time) => new Date(time));
};
