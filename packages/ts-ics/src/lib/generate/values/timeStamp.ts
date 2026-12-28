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

  // RFC 5545 §3.2.19: only a TZID that resolves to a VTIMEZONE or an IANA timezone is written (#275).
  const zonedDateTime = timezone
    ? generateIcsLocalDateTime(dateObject.date, timezone, options?.timezones, {
        onUnknownTimezone: options?.onUnknownTimezone,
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
