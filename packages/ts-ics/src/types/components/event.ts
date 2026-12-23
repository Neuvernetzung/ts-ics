import type { IcsImage } from "../values/image";
import type { IcsConference } from "../values/conference";
import type { IcsRelatedTo } from "../values/relatedTo";
import type { IcsRequestStatus } from "../values/requestStatus";
import type { IcsResources } from "../values/resources";
import type { IcsCategories } from "../values/categories";
import type { IcsProperty } from "../values/property";
import type { IcsText } from "../values/text";
import type { IcsAttachment } from "../values/attachment";
import type { IcsUnknownComponentValues } from "../unknown";
import type { IcsAlarm } from "./alarm";
import type { IcsAttendee } from "../values/attendee";
import type {
  IcsDateObject,
  UnknownTimezoneBehavior,
} from "../values/date";
import type { IcsDurationProperty } from "../values/duration";
import type { IcsOrganizer } from "../values/organizer";
import type { IcsRecurrenceRule } from "../values/recurrenceRule";
import type { IcsRecurrenceId } from "../values/recurrenceId";
import type { IcsEventStatusType } from "../values/status";
import type { IcsExceptionDates } from "../values/exceptionDate";
import type { IcsRecurrenceDates } from "../values/recurrenceDate";
import type { IcsClassType } from "../values/class";
import type { IcsGeo } from "../values/geo";
import type { IcsTimeTransparentType } from "../values/timeTransparent";
import type { IcsTimezone } from "./timezone";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";

/**
 * DTEND and DURATION must not occur together, but both are optional (RFC 5545 §3.6.1).
 * Without either, a DATE start lasts one day and a DATE-TIME start ends at the start (see `getEventEnd`).
 */
export type IcsEventDurationOrEnd =
  | { duration: IcsDurationProperty; end?: never | null }
  | { duration?: never | null; end: IcsDateObject }
  | { duration?: never | null; end?: never | null };

export type IcsEventBase<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  summary?: IcsText;
  uid: IcsProperty<string>;
  created?: IcsDateObject;
  lastModified?: IcsDateObject;
  stamp: IcsDateObject;
  /**
   * DTSTART. RFC 5545 §3.6.1 only requires it in a calendar without a METHOD property (§3.8.2.4),
   * e.g. not in an iTIP CANCEL. ts-ics still requires it, as nearly every event has a start.
   */
  start: IcsDateObject;
  location?: IcsText;
  description?: IcsText;
  categories?: IcsCategories[];
  exceptionDates?: IcsExceptionDates;
  /** Every RDATE value: DATE, DATE-TIME or PERIOD, each with the parameters of its line (RFC 5545 §3.8.5.2). */
  recurrenceDates?: IcsRecurrenceDates;
  recurrenceRule?: IcsRecurrenceRule;
  alarms?: IcsAlarm<TNonStandardValues>[];
  timeTransparent?: IcsProperty<IcsTimeTransparentType>;
  url?: IcsProperty<string>;
  /** GEO: latitude and longitude (RFC 5545 §3.8.1.6). */
  geo?: IcsProperty<IcsGeo>;
  class?: IcsProperty<IcsClassType>;
  organizer?: IcsOrganizer;
  /** PRIORITY: 1 (highest) to 9 (lowest), 0 for undefined (RFC 5545 §3.8.1.9). */
  priority?: IcsProperty<number>;
  sequence?: IcsProperty<number>;
  status?: IcsProperty<IcsEventStatusType>;
  /** Every ATTACH property, with its parameters (RFC 5545 §3.8.1.1). */
  attachments?: IcsAttachment[];
  recurrenceId?: IcsRecurrenceId;
  attendees?: IcsAttendee[];
  comments?: IcsText[];
  /** Every CONTACT, with ALTREP and LANGUAGE (RFC 5545 §3.8.4.2). */
  contacts?: IcsText[];
  /** Every RELATED-TO, with RELTYPE (RFC 5545 §3.8.4.5). */
  relatedTo?: IcsRelatedTo[];
  /** Every REQUEST-STATUS, with LANGUAGE (RFC 5545 §3.8.8.3). */
  requestStatuses?: IcsRequestStatus[];
  /** COLOR: a CSS3 color name to show the component with (RFC 7986 §5.9). */
  color?: IcsProperty<string>;
  /** Every IMAGE, with FMTTYPE, ALTREP and DISPLAY (RFC 7986 §5.10). */
  images?: IcsImage[];
  /** Every CONFERENCE, with FEATURE, LABEL and LANGUAGE (RFC 7986 §5.11). */
  conferences?: IcsConference[];
  /** Every RESOURCES line, with ALTREP and LANGUAGE (RFC 5545 §3.8.1.10). */
  resources?: IcsResources[];
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type IcsEvent<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsEventBase<TNonStandardValues> & IcsEventDurationOrEnd;

export type ParseEventOptions<
  TNonStandardValues extends NonStandardValuesGeneric,
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertEvent<TNonStandardValues extends NonStandardValuesGeneric> =
  ConvertComponentType<
    IcsEvent<TNonStandardValues>,
    ParseEventOptions<TNonStandardValues>
  >;

export type ParseEvent<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsEvent<TNonStandardValues>,
    ParseEventOptions<TNonStandardValues>
  >;
