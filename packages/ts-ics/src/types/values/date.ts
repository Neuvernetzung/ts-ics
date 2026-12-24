import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type { IcsTimezone } from "../components/timezone";

export const dateObjectTypes = ["DATE", "DATE-TIME"] as const;

export type DateObjectTypes = typeof dateObjectTypes;
export type DateObjectType = DateObjectTypes[number];

export type IcsDateObject = IcsOtherParameters & {
  /** The instant in UTC, or with `floating` the wall clock as UTC fields. */
  date: Date;
  type?: DateObjectType;
  /**
   * The `TZID` of a DATE-TIME (RFC 5545 §3.2.19). The generator writes the wall clock of `date` in
   * this timezone; `getLocalDate` returns it.
   */
  timezone?: string;
} & IcsFloatingTimezone;

export type IcsFloatingTimezone = {
  /**
   * Set by the parser when `timezone` resolved to neither a `VTIMEZONE` nor an IANA timezone (#275):
   * `date` then holds the wall clock as UTC fields, not an instant, and is written unchanged.
   */
  floating?: true;
};

export type ConvertDate = ConvertLineType<Date>;

export type ParseDate = ParseLineType<Date>;

/**
 * What to do with a `TZID` that matches neither a `VTIMEZONE` of the calendar nor an IANA timezone (RFC 5545 §3.2.19).
 *
 * - `"floating"` (default): treat the time as a floating time (RFC 5545 §3.3.5, form #1).
 *   Parsing keeps the wall clock as UTC fields in `date`, the `TZID` in `timezone` and sets `floating`;
 *   generating writes such a wall clock without a `TZID` parameter. A date object without `floating`
 *   whose `timezone` does not resolve is written in UTC, so its instant is kept.
 * - `"throw"`: throw an `Error`.
 */
export const unknownTimezoneBehaviors = ["floating", "throw"] as const;

export type UnknownTimezoneBehaviors = typeof unknownTimezoneBehaviors;
export type UnknownTimezoneBehavior = UnknownTimezoneBehaviors[number];

export type TimezoneOptions = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
};

export type ParseTimeStampOptions = TimezoneOptions;

export type ConvertTimeStamp = ConvertLineType<
  IcsDateObject,
  ParseTimeStampOptions
>;

export type ParseTimeStamp = ParseLineType<
  IcsDateObject,
  ParseTimeStampOptions
>;
