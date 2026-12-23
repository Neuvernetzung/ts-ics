import type { IcsOtherParameters } from "../unknown";
import type { IcsDateObject, TimezoneOptions } from "./date";
import type { IcsDuration } from "./duration";
import type { ConvertLineType, ParseLineType } from "../parse";

export const triggerRelations = ["START", "END"] as const;

export type IcsTriggerRelations = typeof triggerRelations;
export type IcsTriggerRelation = IcsTriggerRelations[number];

export type IcsTriggerUnion =
  | { type: "absolute"; value: IcsDateObject }
  | { type: "relative"; value: IcsDuration };

export type IcsTriggerOptions = { related?: IcsTriggerRelation };

export type IcsTriggerBase = IcsOtherParameters & { options?: IcsTriggerOptions };

export type IcsTrigger = IcsTriggerBase & IcsTriggerUnion;

export type ParseTriggerOptions = TimezoneOptions;

export type ConvertTrigger = ConvertLineType<IcsTrigger, ParseTriggerOptions>;

export type ParseTrigger = ParseLineType<IcsTrigger, ParseTriggerOptions>;
