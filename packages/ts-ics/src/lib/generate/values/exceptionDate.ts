import type { IcsExceptionDate } from "@/types/values/exceptionDate";
import { generateIcsTimeStamp } from "./timeStamp";
import type { TimezoneOptions } from "@/types";

type GenerateIcsExceptionDateOptions = TimezoneOptions;

export const generateIcsExceptionDate = (
  exceptionDate: IcsExceptionDate,
  key: string,
  options?: GenerateIcsExceptionDateOptions
) => generateIcsTimeStamp(key, exceptionDate, undefined, options);
