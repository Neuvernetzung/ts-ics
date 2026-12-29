import type { IcsRecurrenceRule, WeekDayNumber } from "@/types";
import { weekDays } from "@/types";

import { iterateBase } from "./iterate";
import { iterateBy } from "./iterateBy";

/**
 * Occurrences of `rule` from `start` up to `end`, both wall clocks in UTC fields, with COUNT applied.
 * Nothing here depends on the timezone of the process (#346).
 */
export const expandOnWallClock = (
  rule: IcsRecurrenceRule,
  start: Date,
  end: Date
): Date[] => {
  const weekStartsOn = ((rule.workweekStart
    ? weekDays.indexOf(rule.workweekStart)
    : 1) % 7) as WeekDayNumber;

  const occurrences: Date[] = [];

  // Periode für Periode erweitern und filtern, damit COUNT erst nach den BY*-Regeln greift.
  for (const date of iterateBase(rule, { start, end })) {
    const [dates] = iterateBy(rule, { start, end, weekStartsOn }, [[date]]);
    occurrences.push(...dates);

    if (rule.count && occurrences.length >= rule.count) break;
  }

  return rule.count ? occurrences.slice(0, rule.count) : occurrences;
};

/**
 * Onsets of a `STANDARD`/`DAYLIGHT` RRULE whose DTSTART is a wall clock `offset` milliseconds east of
 * UTC, its `TZOFFSETFROM` (RFC 5545 §3.6.5). The rule is expanded on that wall clock and every onset
 * converted back with the same offset. `start`, `end` and the returned onsets are instants.
 */
export const expandWithFixedOffset = (
  rule: IcsRecurrenceRule,
  { start, end, offset }: { start: Date; end: Date; offset: number }
): Date[] => {
  const endInstant = rule.until?.date || end;

  return expandOnWallClock(
    rule,
    new Date(start.getTime() + offset),
    new Date(endInstant.getTime() + offset)
  ).map((date) => new Date(date.getTime() - offset));
};
