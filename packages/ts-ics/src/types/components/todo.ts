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
import type { IcsOrganizer } from "../values/organizer";
import type { IcsRecurrenceId } from "../values/recurrenceId";
import type { IcsTodoStatusType } from "../values/status";
import type { IcsRecurrenceRule } from "../values/recurrenceRule";
import type { IcsAttendee } from "../values/attendee";
import type { IcsExceptionDates } from "../values/exceptionDate";

export type IcsTodoDurationOrDue =
  | { start: IcsDateObject; duration: IcsDurationProperty; due?: never | null }
  | { start?: never | null; duration?: never | null; due: IcsDateObject }
  | { start?: never | null; duration?: never | null; due?: never | null };

export type IcsTodoBase<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  stamp: IcsDateObject;
  uid: IcsProperty<string>;
  class?: IcsProperty<IcsClassType>;
  completed?: IcsDateObject;
  created?: IcsDateObject;
  description?: IcsText;
  geo?: IcsProperty<string>;
  lastModified?: IcsDateObject;
  location?: IcsText;
  organizer?: IcsOrganizer;
  percentComplete?: IcsProperty<number>;
  priority?: IcsProperty<string>;
  recurrenceId?: IcsRecurrenceId;
  sequence?: IcsProperty<number>;
  status?: IcsProperty<IcsTodoStatusType>;
  summary?: IcsText;
  url?: IcsProperty<string>;
  recurrenceRule?: IcsRecurrenceRule;
  /** Every ATTACH property, with its parameters (RFC 5545 §3.8.1.1). */
  attachments?: IcsAttachment[];
  /**
   * @deprecated Use `attachments`. A value given here is still generated,
   * as a URI attachment ahead of `attachments`. Parsing never sets it.
   */
  attach?: string;
  attendees?: IcsAttendee[];
  categories?: string[];
  comments?: IcsText[];
  exceptionDates?: IcsExceptionDates;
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
