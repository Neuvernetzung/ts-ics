import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";
import type {
  IcsDateObject,
  IcsFloatingTimezone,
  TimezoneOptions,
} from "./date";
import type { IcsDuration } from "./duration";

/** The end of a PERIOD value: an explicit end, or a duration from its start (RFC 5545 §3.3.9). */
export type IcsRecurrenceDatePeriodEnd =
  | {
      /** The explicit end, like `date` in the `timezone` of the period. */
      end: Date;
      duration?: never | null;
    }
  | { end?: never | null; duration: IcsDuration };

/**
 * An RDATE value with `VALUE=PERIOD` (RFC 5545 §3.8.5.2). `date` and `timezone` are the start of the
 * period, like in `IcsDateObject`, so every recurrence date has a start in `date`.
 */
export type IcsRecurrenceDatePeriod = IcsOtherParameters & {
  type: "PERIOD";
  date: Date;
  timezone?: string;
} & IcsFloatingTimezone &
  IcsRecurrenceDatePeriodEnd;

/** One value of an RDATE property: a DATE, a DATE-TIME or a PERIOD (RFC 5545 §3.8.5.2). */
export type IcsRecurrenceDate = IcsDateObject | IcsRecurrenceDatePeriod;

export type IcsRecurrenceDates = IcsRecurrenceDate[];

export type ParseRecurrenceDatesOptions = TimezoneOptions;

export type ConvertRecurrenceDates = ConvertLineType<
  IcsRecurrenceDates,
  ParseRecurrenceDatesOptions
>;

export type ParseRecurrenceDates = ParseLineType<
  IcsRecurrenceDates,
  ParseRecurrenceDatesOptions
>;
