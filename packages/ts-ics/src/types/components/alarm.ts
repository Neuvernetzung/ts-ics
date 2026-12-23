import type { IcsProperty } from "../values/property";
import type { IcsText } from "../values/text";
import type { IcsUnknownComponentValues } from "../unknown";
import type { UnknownTimezoneBehavior } from "../values/date";
import type { IcsAttachment } from "../values/attachment";
import type { IcsAttendee } from "../values/attendee";
import type { IcsDurationProperty } from "../values/duration";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type { IcsTimezone } from "./timezone";
import type { IcsTrigger } from "../values/trigger";

export const alarmActionTypes = ["AUDIO", "DISPLAY", "EMAIL"] as const;

export type IcsAlarmActionTypes = typeof alarmActionTypes;
export type IcsAlarmActionType = IcsAlarmActionTypes[number];

/**
 * ACTION values other than AUDIO, DISPLAY and EMAIL (RFC 5545 §3.8.6.1): the registered
 * `NONE` (RFC 9074 §7), the deprecated `PROCEDURE` (RFC 2445) and any `x-name`.
 */
export type IcsCustomAlarmActionType = "NONE" | "PROCEDURE" | `X-${string}`;

/**
 * DURATION and REPEAT are both optional, but if one occurs, so must the other (RFC 5545 §3.6.6).
 * `repeat` is how often the alarm repeats after the first trigger, `duration` the delay between repeats.
 */
export type IcsAlarmRepeat =
  | { duration: IcsDurationProperty; repeat: IcsProperty<number> }
  | { duration?: never | null; repeat?: never | null };

type IcsAlarmBase<TNonStandardValues extends NonStandardValuesGeneric> = {
  trigger: IcsTrigger;
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

/** ACTION:AUDIO plays a sound, optionally the one ATTACH (RFC 5545 §3.6.6). */
export type IcsAudioAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsAlarmBase<TNonStandardValues> &
  IcsAlarmRepeat & {
    action: IcsProperty<"AUDIO">;
    /** At most one sound to play. */
    attachments?: [IcsAttachment];
    description?: never;
    summary?: never;
    attendees?: never;
  };

/** ACTION:DISPLAY shows DESCRIPTION (RFC 5545 §3.6.6). */
export type IcsDisplayAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsAlarmBase<TNonStandardValues> &
  IcsAlarmRepeat & {
    action: IcsProperty<"DISPLAY">;
    description: IcsText;
    summary?: never;
    attendees?: never;
    attachments?: never;
  };

/**
 * ACTION:EMAIL sends SUMMARY as subject and DESCRIPTION as body to every ATTENDEE,
 * with every ATTACH attached (RFC 5545 §3.6.6).
 */
export type IcsEmailAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsAlarmBase<TNonStandardValues> &
  IcsAlarmRepeat & {
    action: IcsProperty<"EMAIL">;
    description: IcsText;
    summary: IcsText;
    /** At least one recipient. */
    attendees: [IcsAttendee, ...IcsAttendee[]];
    attachments?: IcsAttachment[];
  };

/** Any other ACTION (`iana-token` or `x-name`, RFC 5545 §3.8.6.1), with no further requirements. */
export type IcsCustomAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> = IcsAlarmBase<TNonStandardValues> &
  IcsAlarmRepeat & {
    action: IcsProperty<IcsCustomAlarmActionType>;
    description?: IcsText;
    summary?: IcsText;
    attendees?: IcsAttendee[];
    attachments?: IcsAttachment[];
  };

/**
 * A VALARM, by ACTION (RFC 5545 §3.6.6). TypeScript does not narrow a union by a nested
 * property such as `action.value`; use `isIcsAlarmAction` to tell the variants apart.
 */
export type IcsAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric,
> =
  | IcsAudioAlarm<TNonStandardValues>
  | IcsDisplayAlarm<TNonStandardValues>
  | IcsEmailAlarm<TNonStandardValues>
  | IcsCustomAlarm<TNonStandardValues>;

export type ParseAlarmOptions<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
};

export type ConvertAlarm<TNonStandardValues extends NonStandardValuesGeneric> =
  ConvertComponentType<
    IcsAlarm<TNonStandardValues>,
    ParseAlarmOptions<TNonStandardValues>
  >;

export type ParseAlarm<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsAlarm<TNonStandardValues>,
    ParseAlarmOptions<TNonStandardValues>
  >;
