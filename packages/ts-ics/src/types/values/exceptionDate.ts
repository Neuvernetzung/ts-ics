import type { IcsDateObject, TimezoneOptions } from "./date";
import type { ConvertLineType, ParseLineType } from "../parse";

export type IcsExceptionDate = IcsDateObject;

export type IcsExceptionDates = IcsExceptionDate[];

export type ParseExceptionDatesOptions = TimezoneOptions;

export type ConvertExceptionDates = ConvertLineType<
  IcsExceptionDates,
  ParseExceptionDatesOptions
>;

export type ParseExceptionDates = ParseLineType<
  IcsExceptionDates,
  ParseExceptionDatesOptions
>;
