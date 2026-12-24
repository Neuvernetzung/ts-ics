import type { IcsDateObject, TimezoneOptions } from "@/types";

import {
  generateIcsDate,
  generateIcsLocalDateTime,
  generateIcsUtcDateTime,
} from "./date";
import { generateIcsLine } from "../utils/addLine";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import {
  generateIcsOptions,
  type GenerateIcsOptionsProps,
} from "../utils/generateOptions";

type GenerateIcsTimeStampOptions = TimezoneOptions & {
  forceUtc?: boolean;
};

export const generateIcsTimeStamp = (
  icsKey: string,
  dateObject: IcsDateObject,
  lineOptions: GenerateIcsOptionsProps = [],
  options?: GenerateIcsTimeStampOptions
) => {
  const timezone =
    dateObject.type !== "DATE" && !options?.forceUtc
      ? dateObject.timezone
      : undefined;

  const zonedDateTime = timezone
    ? generateIcsLocalDateTime(dateObject.date, timezone, {
        timezones: options?.timezones,
        onUnknownTimezone: options?.onUnknownTimezone,
        floating: dateObject.floating,
      })
    : undefined;

  const icsOptions = generateIcsOptions(
    [
      dateObject.type && { key: "VALUE", value: dateObject.type },
      zonedDateTime?.tzid && { key: "TZID", value: zonedDateTime.tzid },
      ...lineOptions,
      ...getIcsOtherParameterOptions(dateObject),
    ].filter((v) => !!v)
  );

  const value =
    dateObject.type === "DATE"
      ? generateIcsDate(dateObject.date)
      : zonedDateTime
        ? zonedDateTime.value
        : generateIcsUtcDateTime(dateObject.date);

  return generateIcsLine(icsKey, value, icsOptions);
};
