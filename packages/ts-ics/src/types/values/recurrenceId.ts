import type { IcsOtherParameters } from "../unknown";
import type { IcsDateObject, TimezoneOptions } from "./date";
import type { ConvertLineType, ParseLineType } from "../parse";

export type IcsRecurrenceId = IcsOtherParameters & {
  range?: "THISANDFUTURE";
  value: IcsDateObject;
};

export type ParseRecurrenceIdOptions = TimezoneOptions;

export type ConvertRecurrenceId = ConvertLineType<
  IcsRecurrenceId,
  ParseRecurrenceIdOptions
>;

export type ParseRecurrenceId = ParseLineType<
  IcsRecurrenceId,
  ParseRecurrenceIdOptions
>;
