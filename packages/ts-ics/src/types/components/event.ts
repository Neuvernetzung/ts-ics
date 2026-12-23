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
import type { IcsClassType } from "../values/class";
import type { IcsTimeTransparentType } from "../values/timeTransparent";
import type { IcsTimezone } from "./timezone";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";

export type IcsEventDurationOrEnd =
  | { duration: IcsDurationProperty; end?: never | null }
  | { duration?: never | null; end: IcsDateObject };

export type IcsEventBase<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  summary: IcsText;
  uid: IcsProperty<string>;
  created?: IcsDateObject;
  lastModified?: IcsDateObject;
  stamp: IcsDateObject;
  start: IcsDateObject;
  location?: IcsText;
  description?: IcsText;
  categories?: string[];
  exceptionDates?: IcsExceptionDates;
  recurrenceRule?: IcsRecurrenceRule;
  alarms?: IcsAlarm<TNonStandardValues>[];
  timeTransparent?: IcsProperty<IcsTimeTransparentType>;
  url?: IcsProperty<string>;
  geo?: IcsProperty<string>;
  class?: IcsProperty<IcsClassType>;
  organizer?: IcsOrganizer;
  priority?: IcsProperty<string>;
  sequence?: IcsProperty<number>;
  status?: IcsProperty<IcsEventStatusType>;
  /** Every ATTACH property, with its parameters (RFC 5545 §3.8.1.1). */
  attachments?: IcsAttachment[];
  /**
   * @deprecated Use `attachments`. A value given here is still generated,
   * as a URI attachment ahead of `attachments`. Parsing never sets it.
   */
  attach?: string;
  recurrenceId?: IcsRecurrenceId;
  attendees?: IcsAttendee[];
  comments?: IcsText[];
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
