import type { IcsRecurrenceRule, IcsTimezone } from "@/types";

import { getLocalDateFromUtc, getUtcDateFromLocal } from "../timezone/getTimezone";
import { expandOnWallClock } from "./expand";
import { addUtcDays, addUtcMonths } from "./utc";

export type ExtendByRecurrenceRuleOptions = {
  /** DTSTART: the first occurrence and the time of day of all others. */
  start: Date;
  /** The last instant to expand to if the rule has no `UNTIL`. Defaults to two years after `start`. */
  end?: Date;
  /** EXDATE instants that are removed from the occurrences. */
  exceptions?: Date[];
  /**
   * The `TZID` of DTSTART. The occurrences then keep the wall clock of DTSTART in this timezone across
   * UTC offset changes (RFC 5545 §3.3.10), and a wall clock in a gap or overlap is resolved like any
   * DATE-TIME with `TZID` (RFC 5545 §3.3.5). Without it (UTC, floating or DATE), the occurrences keep
   * the time of day of `start` in its UTC fields.
   */
  timezone?: string;
  /** `VTIMEZONE`s to resolve `timezone` with before falling back to IANA. */
  timezones?: IcsTimezone[];
};

export const DEFAULT_END_IN_YEARS = 2;

/** One day of slack around `end` when it is moved to the wall clock of a timezone. */
const END_SLACK_DAYS = 1;

export const extendByRecurrenceRule = (
  rule: IcsRecurrenceRule,
  options: ExtendByRecurrenceRuleOptions
): Date[] => {
  const start: Date = options.start;

  const end: Date =
    rule.until?.date ||
    options?.end ||
    addUtcMonths(start, DEFAULT_END_IN_YEARS * 12);

  const exceptions: Date[] = options.exceptions || [];

  const localStart =
    options.timezone &&
    getLocalDateFromUtc(start, options.timezone, options.timezones);

  let occurrences: Date[];

  if (options.timezone && localStart) {
    const { timezone, timezones } = options;
    const localEnd =
      getLocalDateFromUtc(end, timezone, timezones) ??
      new Date(end.getTime());

    occurrences = expandOnWallClock(
      rule,
      localStart,
      addUtcDays(localEnd, END_SLACK_DAYS)
    )
      .map((local) => getUtcDateFromLocal(local, timezone, timezones) ?? local)
      .filter((date) => date.getTime() <= end.getTime());
  } else {
    // Without a timezone, the UTC fields of `start` are its wall clock.
    occurrences = expandOnWallClock(rule, start, end);
  }

  const exceptionTimes = new Set(exceptions.map((exception) => exception.getTime()));

  // EXDATE wird nach COUNT angewendet und verbraucht damit Vorkommen (RFC 5545 3.8.5.1).
  return occurrences.filter((date) => !exceptionTimes.has(date.getTime()));
};
