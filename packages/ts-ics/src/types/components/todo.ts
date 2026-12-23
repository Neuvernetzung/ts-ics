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
import type {
  IcsDateObject,
  UnknownTimezoneBehavior,
} from "../values/date";
import type { IcsDurationProperty } from "../values/duration";
import type { IcsTimezone } from "./timezone";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { IcsClassType } from "../values/class";
import type { IcsGeo } from "../values/geo";
import type { IcsOrganizer } from "../values/organizer";
import type { IcsRecurrenceId } from "../values/recurrenceId";
import type { IcsTodoStatusType } from "../values/status";
import type { IcsRecurrenceRule } from "../values/recurrenceRule";
import type { IcsAttendee } from "../values/attendee";
import type { IcsExceptionDates } from "../values/exceptionDate";
import type { IcsRecurrenceDates } from "../values/recurrenceDate";

/**
 * DUE and DURATION must not occur together, and DURATION needs DTSTART (RFC 5545 §3.6.2).
 * Otherwise DTSTART and DUE are each optional.
 */
export type IcsTodoDurationOrDue =
  | { start: IcsDateObject; duration: IcsDurationProperty; due?: never | null }
  | { start?: IcsDateObject; duration?: never | null; due?: IcsDateObject };

export type IcsTodoBase<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  stamp: IcsDateObject;
  uid: IcsProperty<string>;
  class?: IcsProperty<IcsClassType>;
  completed?: IcsDateObject;
  created?: IcsDateObject;
  description?: IcsText;
  /** GEO: latitude and longitude (RFC 5545 §3.8.1.6). */
  geo?: IcsProperty<IcsGeo>;
  lastModified?: IcsDateObject;
  location?: IcsText;
  organizer?: IcsOrganizer;
  percentComplete?: IcsProperty<number>;
  /** PRIORITY: 1 (highest) to 9 (lowest), 0 for undefined (RFC 5545 §3.8.1.9). */
  priority?: IcsProperty<number>;
  recurrenceId?: IcsRecurrenceId;
  sequence?: IcsProperty<number>;
  status?: IcsProperty<IcsTodoStatusType>;
  summary?: IcsText;
  url?: IcsProperty<string>;
  recurrenceRule?: IcsRecurrenceRule;
  /** Every ATTACH property, with its parameters (RFC 5545 §3.8.1.1). */
  attachments?: IcsAttachment[];
  attendees?: IcsAttendee[];
  categories?: IcsCategories[];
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
  exceptionDates?: IcsExceptionDates;
  /** Every RDATE value: DATE, DATE-TIME or PERIOD, each with the parameters of its line (RFC 5545 §3.8.5.2). */
  recurrenceDates?: IcsRecurrenceDates;
  alarms?: IcsAlarm<TNonStandardValues>[];
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type IcsTodo<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsTodoBase<TNonStandardValues> & IcsTodoDurationOrDue;

export type ParseTodoOptions<
  TNonStandardValues extends NonStandardValuesGeneric,
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertTodo<TNonStandardValues extends NonStandardValuesGeneric> =
  ConvertComponentType<
    IcsTodo<TNonStandardValues>,
    ParseTodoOptions<TNonStandardValues>
  >;

export type ParseTodo<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsTodo<TNonStandardValues>,
    ParseTodoOptions<TNonStandardValues>
  >;
