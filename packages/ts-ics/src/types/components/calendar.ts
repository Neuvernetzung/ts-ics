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
import type { IcsDateObject, UnknownTimezoneBehavior } from "../values/date";
import type { IcsText } from "../values/text";
import type { IcsCategories } from "../values/categories";
import type { IcsDurationProperty } from "../values/duration";
import type { IcsImage } from "../values/image";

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
  /**
   * Every NAME, one per language, with ALTREP and LANGUAGE (RFC 7986 §5.1). Without a NAME,
   * `X-WR-CALNAME` is read instead. The generator also writes the first name as `X-WR-CALNAME`.
   */
  names?: IcsText[];
  /** Every DESCRIPTION, one per language, with ALTREP and LANGUAGE (RFC 7986 §5.2). */
  descriptions?: IcsText[];
  /** UID: a unique identifier of the calendar (RFC 7986 §5.3). */
  uid?: IcsProperty<string>;
  /** LAST-MODIFIED: when the calendar data last changed, always written in UTC (RFC 7986 §5.4). */
  lastModified?: IcsDateObject;
  /** URL: where the calendar can be found, e.g. a web page about it (RFC 7986 §5.5). */
  url?: IcsProperty<string>;
  /** Every CATEGORIES line, with LANGUAGE (RFC 7986 §5.6). */
  categories?: IcsCategories[];
  /** REFRESH-INTERVAL: how often a subscriber should poll for updates, written with `VALUE=DURATION` (RFC 7986 §5.7). */
  refreshInterval?: IcsDurationProperty;
  /** SOURCE: the URI to load fresh calendar data from (RFC 7986 §5.8). */
  source?: IcsProperty<string>;
  /** COLOR: a CSS3 color name, e.g. `turquoise` (RFC 7986 §5.9). */
  color?: IcsProperty<string>;
  /** Every IMAGE, with FMTTYPE, ALTREP and DISPLAY (RFC 7986 §5.10). */
  images?: IcsImage[];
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
