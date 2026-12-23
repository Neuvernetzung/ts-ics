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

export const freeBusyTypes = [
  "FREE",
  "BUSY",
  "BUSY-UNAVAILABLE",
  "BUSY-TENTATIVE",
] as const;

export type FreeBusyTypes = typeof freeBusyTypes;
export type FreeBusyType = FreeBusyTypes[number];

export type IcsFreeBusyTimeValueDurationOrEnd =
  | { duration: IcsDuration; end?: never | null }
  | { duration?: never | null; end: Date };

export type IcsFreeBusyTimeValueBase = {
  start: Date;
};

export type IcsFreeBusyTimeValue = IcsFreeBusyTimeValueBase &
  IcsFreeBusyTimeValueDurationOrEnd;

export type IcsFreeBusyTime = IcsOtherParameters & {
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
