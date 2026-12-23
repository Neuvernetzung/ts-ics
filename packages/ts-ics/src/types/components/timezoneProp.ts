import type { IcsProperty } from "../values/property";
import type { IcsText } from "../values/text";
import type { IcsTimezoneName } from "../values/timezoneName";
import type { IcsUnknownComponentValues } from "../unknown";
import {
  VTIMEZONE_DAYLIGHT_OBJECT_KEY,
  VTIMEZONE_STANDARD_OBJECT_KEY,
} from "@/constants";
import type { UnknownTimezoneBehavior } from "../values/date";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type { IcsRecurrenceRule } from "../values/recurrenceRule";
import type { IcsTimezone } from "./timezone";

export const TIMEZONE_PROP_COMPONENTS = [
  VTIMEZONE_STANDARD_OBJECT_KEY,
  VTIMEZONE_DAYLIGHT_OBJECT_KEY,
] as const;

export type IcsTimezonePropTypes = typeof TIMEZONE_PROP_COMPONENTS;
export type IcsTimezonePropType = IcsTimezonePropTypes[number];

export type IcsTimezoneProp<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric
> = {
  type: IcsTimezonePropType;
  /**
   * DTSTART: the onset, resolved with TZOFFSETFROM (RFC 5545 §3.6.5). It is a local time,
   * so `TZID` and `VALUE` have no field; only the other parameters are kept.
   */
  start: IcsProperty<Date>;
  offsetTo: IcsProperty<string>;
  offsetFrom: IcsProperty<string>;
  recurrenceRule?: IcsRecurrenceRule;
  comments?: IcsText[];
  /**
   * RDATE: every onset besides DTSTART and RRULE, from all RDATE lines and their value lists. Like
   * DTSTART, each is a local DATE-TIME resolved with TZOFFSETFROM (RFC 5545 §3.6.5, §3.8.5.2), so
   * `TZID` and `VALUE` have no field; only the other parameters of its line are kept.
   */
  recurrenceDates?: IcsProperty<Date>[];
  /** TZNAME: may occur several times, e.g. once per language (RFC 5545 §3.8.3.2). */
  names?: IcsTimezoneName[];
  nonStandard?: TNonStandardValues;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type ParseTimezonePropOptions<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertTimezoneProp<
  TNonStandardValues extends NonStandardValuesGeneric
> = ConvertComponentType<
  IcsTimezoneProp<TNonStandardValues>,
  ParseTimezonePropOptions<TNonStandardValues>
>;

export type ParseTimezoneProp<
  TNonStandardValues extends NonStandardValuesGeneric
> = ParseComponentType<
  IcsTimezoneProp<TNonStandardValues>,
  ParseTimezonePropOptions<TNonStandardValues>
>;
