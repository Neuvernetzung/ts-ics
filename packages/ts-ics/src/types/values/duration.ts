import type { IcsOtherParameters } from "../unknown";
import type { ConvertLineType, ParseLineType } from "../parse";

export type IcsDuration = {
  before?: boolean;
  weeks?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
};

/**
 * DURATION as a property: its value plus the parameters it has no typed field for. These are not part
 * of `IcsDuration`, which is also the value of a relative TRIGGER.
 */
export type IcsDurationProperty = IcsDuration & IcsOtherParameters;

export type ConvertDuration = ConvertLineType<IcsDuration>;

export type ParseDuration = ParseLineType<IcsDuration>;
