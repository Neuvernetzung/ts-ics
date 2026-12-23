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

export type IcsAlarm<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric
> = {
  action?: IcsProperty<string>;
  description?: IcsText;
  trigger: IcsTrigger;
  attendees?: IcsAttendee[];
  duration?: IcsDurationProperty;
  repeat?: IcsProperty<number>;
  summary?: IcsText;
  attachments?: IcsAttachment[];
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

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
