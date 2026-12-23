import type { IcsProperty } from "../values/property";
import type { IcsUnknownComponentValues } from "../unknown";
import type { UnknownTimezoneBehavior } from "../values/date";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValues,
} from "../nonStandard/nonStandardValues";
import type { ConvertComponentType, ParseComponentType } from "../parse";
import type { IcsTimezoneProp } from "./timezoneProp";

export type IcsTimezone<
  TNonStandardValues extends NonStandardValuesGeneric = NonStandardValuesGeneric
> = {
  /** TZID */
  id: IcsProperty<string>;
  lastModified?: Date;
  /** TZURL */
  url?: IcsProperty<string>;
  props: IcsTimezoneProp<TNonStandardValues>[];
  nonStandard?: Partial<TNonStandardValues>;
  iana?: IcsUnknownComponentValues["iana"];
  unknownComponents?: IcsUnknownComponentValues["unknownComponents"];
};

export type ParseTimezoneOptions<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  nonStandard?: ParseNonStandardValues<TNonStandardValues>;
  timezones?: IcsTimezone[];
  onUnknownTimezone?: UnknownTimezoneBehavior;
};

export type ConvertTimezone<
  TNonStandardValues extends NonStandardValuesGeneric
> = ConvertComponentType<
  IcsTimezone<TNonStandardValues>,
  ParseTimezoneOptions<TNonStandardValues>
>;

export type ParseTimezone<TNonStandardValues extends NonStandardValuesGeneric> =
  ParseComponentType<
    IcsTimezone<TNonStandardValues>,
    ParseTimezoneOptions<TNonStandardValues>
  >;
