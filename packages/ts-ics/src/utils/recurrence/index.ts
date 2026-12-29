import { UTCDateMini } from "@date-fns/utc";
import { addYears } from "date-fns/addYears";
import { isDate } from "date-fns/isDate";

import type { IcsDateObject, IcsRecurrenceRule, IcsTimezone } from "@/types";

import {
  getLocalDateFromUtc,
  getUtcDateFromLocal,
  isTimezoneResolvable,
} from "../timezone/getTimezone";
import { expandOnWallClock, UTC_WALL_CLOCK, type WallClock } from "./expand";

export type ExtendByRecurrenceRuleOptions = {
  /**
   * DTSTART, e.g. `event.start`. With a `timezone`, the occurrences keep its wall clock in that timezone
   * across UTC offset changes (RFC 5545 §3.3.10), and a wall clock in a gap or overlap is resolved like
   * any DATE-TIME with `TZID` (RFC 5545 §3.3.5). A `Date`, or a date object without a resolvable
   * `timezone`, is expanded in UTC.
   */
  start: Date | IcsDateObject;
  end?: Date;
  exceptions?: Date[];
  /** The `VTIMEZONE`s of the calendar, to look up the `timezone` of `start`. IANA timezones need none. */
  timezones?: IcsTimezone[];
};

export const DEFAULT_END_IN_YEARS = 2;

const getWallClock = (
  { date, timezone }: IcsDateObject,
  timezones?: IcsTimezone[]
): WallClock => {
  if (!timezone || !isTimezoneResolvable(date, timezone, timezones))
    return UTC_WALL_CLOCK;

  return {
    toLocal: (utc) => getLocalDateFromUtc(utc, timezone, timezones) ?? utc,
    toUtc: (local) => getUtcDateFromLocal(local, timezone, timezones) ?? local,
  };
};

export const extendByRecurrenceRule = (
  rule: IcsRecurrenceRule,
  options: ExtendByRecurrenceRuleOptions
): Date[] => {
  const dtStart: IcsDateObject = isDate(options.start)
    ? { date: options.start }
    : options.start;
  const start = dtStart.date;

  const end =
    options.end ||
    addYears(new UTCDateMini(start.getTime()), DEFAULT_END_IN_YEARS);

  const exceptions = new Set(options.exceptions?.map((date) => date.getTime()));

  // EXDATE wird nach COUNT angewendet und verbraucht damit Vorkommen (RFC 5545 3.8.5.1).
  return expandOnWallClock(
    rule,
    { start, end },
    getWallClock(dtStart, options.timezones)
  ).filter((date) => !exceptions.has(date.getTime()));
};
