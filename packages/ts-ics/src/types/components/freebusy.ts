import type { IcsRequestStatus } from "../values/requestStatus";
import type { IcsProperty } from "../values/property";
import type { IcsText } from "../values/text";
import type { IcsOtherParameters } from "../unknown";
import type { IcsUnknownComponentValues } from "../unknown";
import type {
  IcsDateObject,
  UnknownTimezoneBehavior,
} from "../values/date";
import type { IcsTimezone } from "./timezone";
import type {
  ConvertComponentType,
  ConvertLineType,
  ParseComponentType,
  ParseLineType,
} from "../parse";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { IcsOrganizer } from "../values/organizer";
import type { IcsAttendee } from "../values/attendee";
import type { IcsDuration } from "../values/duration";

/** The free/busy time types of RFC 5545 §3.2.9. */
export const freeBusyTypes = [
  "FREE",
  "BUSY",
  "BUSY-UNAVAILABLE",
  "BUSY-TENTATIVE",
] as const;

export type FreeBusyTypes = typeof freeBusyTypes;
/** FBTYPE: a type of RFC 5545 §3.2.9 or an `iana-token` / `x-name`. Missing means `BUSY`. */
export type FreeBusyType = FreeBusyTypes[number] | (string & {});

export type IcsFreeBusyTimeValueDurationOrEnd =
  | { duration: IcsDuration; end?: never | null }
  | { duration?: never | null; end: Date };

export type IcsFreeBusyTimeValueBase = {
  start: Date;
};

export type IcsFreeBusyTimeValue = IcsFreeBusyTimeValueBase &
  IcsFreeBusyTimeValueDurationOrEnd;

export type IcsFreeBusyTime = IcsOtherParameters & {
  /** FBTYPE (RFC 5545 §3.2.9), upper-cased when parsing. */
  type?: FreeBusyType;
  values: IcsFreeBusyTimeValue[];
};

export type ConvertFreeBusyTime = ConvertLineType<IcsFreeBusyTime>;

export type ParseFreeBusyTime = ParseLineType<IcsFreeBusyTime>;

export type IcsFreeBusy<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = {
  stamp: IcsDateObject;
  uid: IcsProperty<string>;
  start?: IcsDateObject;
  end?: IcsDateObject;
  organizer?: IcsOrganizer;
  url?: IcsProperty<string>;
  attendees?: IcsAttendee[];
  freeBusy?: IcsFreeBusyTime[];
  comments?: IcsText[];
  /** CONTACT, with ALTREP and LANGUAGE; at most once in VFREEBUSY (RFC 5545 §3.8.4.2). */
  contact?: IcsText;
  /** Every REQUEST-STATUS, with LANGUAGE (RFC 5545 §3.8.8.3). */
  requestStatuses?: IcsRequestStatus[];
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type ParseFreeBusyOptions<
  TNonStandardValues extends NonStandardValuesGeneric,
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertFreeBusy<
  TNonStandardValues extends NonStandardValuesGeneric,
> = ConvertComponentType<
  IcsFreeBusy<TNonStandardValues>,
  ParseFreeBusyOptions<TNonStandardValues>
>;

export type ParseFreeBusy<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsFreeBusy<TNonStandardValues>,
    ParseFreeBusyOptions<TNonStandardValues>
  >;
