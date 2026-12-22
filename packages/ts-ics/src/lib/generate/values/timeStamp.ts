import type { IcsDateObject, TimezoneOptions } from "@/types";
import { getTimezoneObjectOffset } from "@/utils";

import {
  generateIcsDate,
  generateIcsLocalDateTime,
  generateIcsUtcDateTime,
} from "./date";
import { generateIcsLine } from "../utils/addLine";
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
  const local =
    dateObject.type !== "DATE" && !options?.forceUtc
      ? dateObject.local
      : undefined;

  // RFC 5545 §3.2.19: only write a TZID that resolves to a VTIMEZONE or an IANA timezone (#275).
  const writeTzid =
    !!local &&
    !!getTimezoneObjectOffset(local.date, local.timezone, options?.timezones);

  const icsOptions = generateIcsOptions(
    [
      dateObject.type && { key: "VALUE", value: dateObject.type },
      writeTzid && local && { key: "TZID", value: local.timezone },
      ...lineOptions,
    ].filter((v) => !!v)
  );

  const value =
    dateObject.type === "DATE"
      ? generateIcsDate(dateObject.date)
      : local
      ? generateIcsLocalDateTime(dateObject.date, local, options?.timezones, {
          onUnknownTimezone: options?.onUnknownTimezone,
        })
      : generateIcsUtcDateTime(dateObject.date);

  return generateIcsLine(icsKey, value, icsOptions);
};
