import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type { IcsTimezone } from "../components/timezone";

export const dateObjectTypes = ["DATE", "DATE-TIME"] as const;

export type DateObjectTypes = typeof dateObjectTypes;
export type DateObjectType = DateObjectTypes[number];

export type DateObjectTzProps = {
  date: Date;
  timezone: string;
  tzoffset: string;
};

export type IcsDateObject = IcsOtherParameters & {
  date: Date;
  type?: DateObjectType;
  local?: DateObjectTzProps;
};

export type ConvertDate = ConvertLineType<Date>;

export type ParseDate = ParseLineType<Date>;

/**
 * What to do with a `TZID` that matches neither a `VTIMEZONE` of the calendar nor an IANA timezone (RFC 5545 §3.2.19).
 *
 * - `"floating"` (default): treat the time as a floating time (RFC 5545 §3.3.5, form #1).
 *   Parsing keeps the wall clock as UTC fields and keeps the `TZID` in `local.timezone`;
 *   generating writes the local wall clock without a `TZID` parameter.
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
