import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type { IcsTimezone } from "../components/timezone";

export const dateObjectTypes = ["DATE", "DATE-TIME"] as const;

export type DateObjectTypes = typeof dateObjectTypes;
export type DateObjectType = DateObjectTypes[number];

export type IcsDateObject = IcsOtherParameters & {
  /**
   * The instant in UTC. For a floating time, whose `timezone` resolves to neither a `VTIMEZONE` nor
   * an IANA timezone, the wall clock as UTC fields.
   */
  date: Date;
  type?: DateObjectType;
  /**
   * The `TZID` of a DATE-TIME (RFC 5545 §3.2.19). The generator writes the wall clock of `date` in
   * this timezone; `getLocalDate` returns it.
   */
  timezone?: string;
};

export type ConvertDate = ConvertLineType<Date>;

export type ParseDate = ParseLineType<Date>;

/**
 * What to do with a `TZID` that matches neither a `VTIMEZONE` of the calendar nor an IANA timezone (RFC 5545 §3.2.19).
 *
 * - `"floating"` (default): treat the time as a floating time (RFC 5545 §3.3.5, form #1).
 *   Parsing keeps the wall clock as UTC fields in `date` and keeps the `TZID` in `timezone`;
 *   generating writes the UTC fields of `date` as the wall clock without a `TZID` parameter.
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
