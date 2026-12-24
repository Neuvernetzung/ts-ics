import type { IcsFloatingTimezone, TimezoneOptions } from "@/types";
import {
  createUnknownTimezoneError,
  getLocalDateFromUtc,
  isTimezoneResolvable,
  timeZoneOffsetToMilliseconds,
} from "@/utils";
import { addMilliseconds, isDate } from "date-fns";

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

type GenerateIcsLocalDateTimeOptions = TimezoneOptions & IcsFloatingTimezone;

/**
 * Writes `date` as a DATE-TIME in `timezone`. `tzid` is the `TZID` parameter to write with it; it is
 * left out if `timezone` resolves to neither a `VTIMEZONE` of `timezones` nor an IANA timezone
 * (RFC 5545 §3.2.19, #275), and then an `Error` is thrown with `onUnknownTimezone: "throw"`.
 *
 * - `date` is a UTC instant: its wall clock in `timezone` is written, or, if `timezone` does not
 *   resolve, the instant in UTC, so the time is never shifted.
 * - With `floating`, `date` holds the wall clock as UTC fields, which are written unchanged.
 */
export const generateIcsLocalDateTime = (
  date: Date,
  timezone: string,
  options?: GenerateIcsLocalDateTimeOptions
): { value: string; tzid?: string } => {
  if (!isDate(date)) throw Error(`Incorrect date object: ${date}`);

  const local = options?.floating
    ? isTimezoneResolvable(date, timezone, options.timezones)
      ? date
      : undefined
    : getLocalDateFromUtc(date, timezone, options?.timezones);

  if (local) return { value: generateIcsDateTime(local, true), tzid: timezone };

  if (options?.onUnknownTimezone === "throw")
    throw createUnknownTimezoneError(timezone);

  return { value: generateIcsDateTime(date, options?.floating) };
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
