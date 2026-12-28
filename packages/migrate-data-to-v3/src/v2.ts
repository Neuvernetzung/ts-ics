/**
 * The data types of ts-ics v2 (2.4.10), the input of the migration. They are copied here so this
 * package does not depend on ts-ics v2; `tests/v2Types.test.ts` checks they match the published ones.
 */

// biome-ignore lint/suspicious/noExplicitAny: <same generic as ts-ics>
export type V2NonStandardValuesGeneric = Record<string, any>;

export type V2DateObjectType = "DATE" | "DATE-TIME";

export type V2DateObjectTzProps = {
  /** The wall clock in `timezone`, as the UTC fields of the date. */
  date: Date;
  timezone: string;
  tzoffset: string;
};

export type V2IcsDateObject = {
  /** The instant in UTC. */
  date: Date;
  type?: V2DateObjectType;
  local?: V2DateObjectTzProps;
};

export type V2IcsDuration = {
  before?: boolean;
  weeks?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
};

export type V2IcsWeekDay = "SU" | "MO" | "TU" | "WE" | "TH" | "FR" | "SA";

export type V2IcsWeekdayNumber = {
  day: V2IcsWeekDay;
  occurrence?: number;
};

export type V2IcsRecurrenceRule = {
  frequency:
    | "SECONDLY"
    | "MINUTELY"
    | "HOURLY"
    | "DAILY"
    | "WEEKLY"
    | "MONTHLY"
    | "YEARLY";
  until?: V2IcsDateObject;
  count?: number;
  interval?: number;
  bySecond?: number[];
  byMinute?: number[];
  byHour?: number[];
  byDay?: V2IcsWeekdayNumber[];
  byMonthday?: number[];
  byYearday?: number[];
  byWeekNo?: number[];
  byMonth?: number[];
  bySetPos?: number[];
  workweekStart?: V2IcsWeekDay;
};

export type V2IcsRecurrenceId = {
  range?: "THISANDFUTURE";
  value: V2IcsDateObject;
};

export type V2IcsExceptionDates = V2IcsDateObject[];

export type V2IcsAttachment =
  | {
      type: "uri";
      url: string;
      formatType?: string;
      encoding?: never;
      value?: never;
      binary?: never;
    }
  | {
      type: "binary";
      url?: never;
      formatType?: never;
      encoding?: "BASE64";
      value?: "BINARY";
      binary: string;
    };

export type V2IcsAttendeePartStatusType =
  | "NEEDS-ACTION"
  | "ACCEPTED"
  | "DECLINED"
  | "TENTATIVE"
  | "DELEGATED";

export type V2IcsAttendee = {
  email: string;
  name?: string;
  member?: string;
  delegatedFrom?: string;
  role?: string;
  partstat?: V2IcsAttendeePartStatusType;
  dir?: string;
  sentBy?: string;
  rsvp?: boolean;
  cutype?: string;
};

export type V2IcsOrganizer = {
  name?: string;
  email: string;
  dir?: string;
  sentBy?: string;
};

export type V2IcsTrigger = { options?: { related?: "START" | "END" } } & (
  | { type: "absolute"; value: V2IcsDateObject }
  | { type: "relative"; value: V2IcsDuration }
);

export type V2IcsClassType = "PRIVATE" | "PUBLIC" | "CONFIDENTIAL";

export type V2IcsTimeTransparentType = "TRANSPARENT" | "OPAQUE";

export type V2IcsEventStatusType = "TENTATIVE" | "CONFIRMED" | "CANCELLED";

export type V2IcsTodoStatusType =
  | "NEEDS-ACTION"
  | "COMPLETED"
  | "IN-PROGRESS"
  | "CANCELLED";

export type V2IcsJournalStatusType = "DRAFT" | "FINAL" | "CANCELLED";

export type V2IcsAlarm<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  action?: string;
  description?: string;
  trigger: V2IcsTrigger;
  attendees?: V2IcsAttendee[];
  duration?: V2IcsDuration;
  repeat?: number;
  summary?: string;
  attachments?: V2IcsAttachment[];
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2IcsEventDurationOrEnd =
  | { duration: V2IcsDuration; end?: never | null }
  | { duration?: never | null; end: V2IcsDateObject };

export type V2IcsEventBase<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  summary: string;
  uid: string;
  created?: V2IcsDateObject;
  lastModified?: V2IcsDateObject;
  stamp: V2IcsDateObject;
  start: V2IcsDateObject;
  location?: string;
  description?: string;
  descriptionAltRep?: string;
  categories?: string[];
  exceptionDates?: V2IcsExceptionDates;
  recurrenceRule?: V2IcsRecurrenceRule;
  alarms?: V2IcsAlarm<TNonStandardValues>[];
  timeTransparent?: V2IcsTimeTransparentType;
  url?: string;
  geo?: string;
  class?: V2IcsClassType;
  organizer?: V2IcsOrganizer;
  priority?: string;
  sequence?: number;
  status?: V2IcsEventStatusType;
  attach?: string;
  recurrenceId?: V2IcsRecurrenceId;
  attendees?: V2IcsAttendee[];
  comment?: string;
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2IcsEvent<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = V2IcsEventBase<TNonStandardValues> & V2IcsEventDurationOrEnd;

export type V2IcsTodoDurationOrDue =
  | { start: V2IcsDateObject; duration: V2IcsDuration; due?: never | null }
  | { start?: never | null; duration?: never | null; due: V2IcsDateObject }
  | { start?: never | null; duration?: never | null; due?: never | null };

export type V2IcsTodoBase<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  stamp: V2IcsDateObject;
  uid: string;
  class?: V2IcsClassType;
  completed?: V2IcsDateObject;
  created?: V2IcsDateObject;
  description?: string;
  geo?: string;
  lastModified?: V2IcsDateObject;
  location?: string;
  organizer?: V2IcsOrganizer;
  percentComplete?: number;
  priority?: string;
  recurrenceId?: V2IcsRecurrenceId;
  sequence?: number;
  status?: V2IcsTodoStatusType;
  summary?: string;
  url?: string;
  recurrenceRule?: V2IcsRecurrenceRule;
  attach?: string;
  attendees?: V2IcsAttendee[];
  categories?: string[];
  comment?: string;
  exceptionDates?: V2IcsExceptionDates;
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2IcsTodo<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = V2IcsTodoBase<TNonStandardValues> & V2IcsTodoDurationOrDue;

export type V2IcsJournal<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  stamp: V2IcsDateObject;
  uid: string;
  class?: V2IcsClassType;
  created?: V2IcsDateObject;
  start?: V2IcsDateObject;
  lastModified?: V2IcsDateObject;
  organizer?: V2IcsOrganizer;
  recurrenceId?: V2IcsRecurrenceId;
  sequence?: number;
  status?: V2IcsJournalStatusType;
  summary?: string;
  url?: string;
  recurrenceRule?: V2IcsRecurrenceRule;
  attach?: string;
  attendees?: V2IcsAttendee[];
  categories?: string[];
  comment?: string;
  description?: string;
  geo?: string;
  exceptionDates?: V2IcsExceptionDates;
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2FreeBusyType =
  | "FREE"
  | "BUSY"
  | "BUSY-UNAVAILABLE"
  | "BUSY-TENTATIVE";

export type V2IcsFreeBusyTimeValue = { start: Date } & (
  | { duration: V2IcsDuration; end?: never | null }
  | { duration?: never | null; end: Date }
);

export type V2IcsFreeBusyTime = {
  type?: V2FreeBusyType;
  values: V2IcsFreeBusyTimeValue[];
};

export type V2IcsFreeBusy<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  stamp: V2IcsDateObject;
  uid: string;
  start?: V2IcsDateObject;
  end?: V2IcsDateObject;
  organizer?: V2IcsOrganizer;
  url?: string;
  attendees?: V2IcsAttendee[];
  freeBusy?: V2IcsFreeBusyTime[];
  comment?: string;
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2IcsTimezoneProp<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  type: "STANDARD" | "DAYLIGHT";
  /** The onset; v2 writes its wall clock in TZOFFSETTO. */
  start: Date;
  offsetTo: string;
  offsetFrom: string;
  recurrenceRule?: V2IcsRecurrenceRule;
  comment?: string;
  recurrenceDate?: V2IcsDateObject;
  name?: string;
  nonStandard?: TNonStandardValues;
};

export type V2IcsTimezone<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  id: string;
  lastModified?: Date;
  url?: string;
  props: V2IcsTimezoneProp<TNonStandardValues>[];
  nonStandard?: Partial<TNonStandardValues>;
};

export type V2IcsCalendar<
  TNonStandardValues extends
    V2NonStandardValuesGeneric = V2NonStandardValuesGeneric,
> = {
  version: "2.0";
  prodId: string;
  method?: string;
  timezones?: V2IcsTimezone<TNonStandardValues>[];
  events?: V2IcsEvent<TNonStandardValues>[];
  todos?: V2IcsTodo<TNonStandardValues>[];
  journals?: V2IcsJournal<TNonStandardValues>[];
  freeBusy?: V2IcsFreeBusy<TNonStandardValues>[];
  name?: string;
  nonStandard?: Partial<TNonStandardValues>;
};
