import type { IcsProperty } from "../values/property";
import type { IcsUnknownComponentValues } from "../unknown";
import type { IcsEvent } from "./event";
import type { IcsFreeBusy } from "./freebusy";
import type { IcsJournal } from "./journal";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type { IcsTimezone } from "./timezone";
import type { IcsTodo } from "./todo";
import type { UnknownTimezoneBehavior } from "../values/date";

/** The iTIP methods of RFC 5546 §1.4 (METHOD, RFC 5545 §3.7.2). */
export const calendarMethods = [
  "PUBLISH",
  "REQUEST",
  "REPLY",
  "ADD",
  "CANCEL",
  "REFRESH",
  "COUNTER",
  "DECLINECOUNTER",
] as const;

export type IcsCalendarMethods = typeof calendarMethods;
export type IcsCalendarMethod = IcsCalendarMethods[number];

/** The calendar scales of RFC 5545 §3.7.1. */
export const calendarScales = ["GREGORIAN"] as const;

export type IcsCalendarScales = typeof calendarScales;
export type IcsCalendarScale = IcsCalendarScales[number];

export const calendarVersions = ["2.0"] as const;

export type IcsCalendarVersions = typeof calendarVersions;
export type IcsCalendarVersion = IcsCalendarVersions[number];

export type IcsCalendar<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric
> = {
  version: IcsProperty<IcsCalendarVersion>;
  prodId: IcsProperty<string>;
  /** CALSCALE: the calendar scale; missing means `GREGORIAN` (RFC 5545 §3.7.1). */
  calendarScale?: IcsProperty<IcsCalendarScale | (string & {})>;
  /** METHOD: the iTIP method (RFC 5545 §3.7.2, RFC 5546 §1.4). IANA and X- methods are kept as they are. */
  method?: IcsProperty<IcsCalendarMethod | (string & {})>;
  timezones?: IcsTimezone<TNonStandardValues>[];
  events?: IcsEvent<TNonStandardValues>[];
  todos?: IcsTodo<TNonStandardValues>[];
  journals?: IcsJournal<TNonStandardValues>[];
  freeBusy?: IcsFreeBusy<TNonStandardValues>[];
  /** X-WR-CALNAME */
  name?: IcsProperty<string>;
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type ParseCalendarOptions<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
  onUnknownTimezone?: UnknownTimezoneBehavior;
};

export type ConvertCalendar<
  TNonStandardValues extends NonStandardValuesGeneric
> = ConvertComponentType<
  IcsCalendar<TNonStandardValues>,
  ParseCalendarOptions<TNonStandardValues>
>;

export type ParseCalendar<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsCalendar<TNonStandardValues>,
    ParseCalendarOptions<TNonStandardValues>
  >;
