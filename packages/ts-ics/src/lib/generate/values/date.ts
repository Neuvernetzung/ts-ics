import type { IcsTimezone, TimezoneOptions } from "@/types";
import {
  createUnknownTimezoneError,
  getLocalDateFromUtc,
  timeZoneOffsetToMilliseconds,
} from "@/utils";
import { addMilliseconds } from "date-fns/addMilliseconds";
import { isDate } from "date-fns/isDate";

export const generateIcsDate = (date: Date) => {
  if (!isDate(date)) throw Error(`Incorrect date object: ${date}`);

  const isoDate = date.toISOString();

  const year = isoDate.slice(0, 4);
  const month = isoDate.slice(5, 7);
  const d = isoDate.slice(8, 10);

  return `${year}${month}${d}`;
};

export const generateIcsUtcDateTime = (date: Date) => {
  if (!isDate(date)) throw Error(`Incorrect date object: ${date}`);

  return generateIcsDateTime(date);
};

/**
 * Writes the wall clock of the UTC instant `date` in `timezone` as a local DATE-TIME, with `tzid` as
 * its `TZID` parameter. If `timezone` resolves to neither a `VTIMEZONE` of `timezones` nor an IANA
 * timezone (RFC 5545 §3.2.19, #275), `date` is written in UTC without `tzid`, so its instant is kept,
 * or an `Error` is thrown with `onUnknownTimezone: "throw"`.
 */
export const generateIcsLocalDateTime = (
  date: Date,
  timezone: string,
  timezones?: IcsTimezone[],
  options?: Pick<TimezoneOptions, "onUnknownTimezone">
): { value: string; tzid?: string } => {
  if (!isDate(date)) throw Error(`Incorrect date object: ${date}`);

  const local = getLocalDateFromUtc(date, timezone, timezones);

  if (local) return { value: generateIcsDateTime(local, true), tzid: timezone };

  if (options?.onUnknownTimezone === "throw")
    throw createUnknownTimezoneError(timezone);

  // A wall clock written without its TZID would be shifted by the timezone's offset (#293).
  return { value: generateIcsDateTime(date) };
};

const generateIcsDateTime = (date: Date, isLocal?: boolean): string => {
  const isoDate = date.toISOString();

  const year = isoDate.slice(0, 4);
  const month = isoDate.slice(5, 7);
  const d = isoDate.slice(8, 10);
  const hour = isoDate.slice(11, 13);
  const minutes = isoDate.slice(14, 16);
  const seconds = isoDate.slice(17, 19);

  return `${year}${month}${d}T${hour}${minutes}${seconds}${isLocal ? "" : "Z"}`;
};

export const generateIcsLocalOnlyDateTime = (date: Date, offset: string) => {
  const offsetMs = timeZoneOffsetToMilliseconds(offset);
  const offsetDate = addMilliseconds(date, offsetMs);

  return generateIcsDateTime(offsetDate, true);
};
