import type { IcsRecurrenceId, TimezoneOptions } from "@/types";

import { generateIcsTimeStamp } from "./timeStamp";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";

type GenerateIcsExceptionDateOptions = TimezoneOptions;

export const generateIcsRecurrenceId = (
  value: IcsRecurrenceId,
  options?: GenerateIcsExceptionDateOptions
) => {
  let icsString = "";

  icsString += generateIcsTimeStamp(
    "RECURRENCE-ID",
    value.value,
    [
      ...(value.range ? [{ key: "RANGE", value: value.range }] : []),
      ...getIcsOtherParameterOptions(value),
    ],
    options
  );

  return icsString;
};
