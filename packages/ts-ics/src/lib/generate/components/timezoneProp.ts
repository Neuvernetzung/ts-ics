import { VTIMEZONE_PROP_TO_KEYS } from "@/constants/keys/timezoneProp";
import type { IcsTimezoneProp } from "@/types/components/timezoneProp";

import { generateIcsLocalOnlyDateTime } from "../values/date";
import { generateIcsRecurrenceRule } from "../values/recurrenceRule";
import { generateIcsProperty } from "../values/property";
import { generateIcsText } from "../values/text";
import { generateIcsTimezoneName } from "../values/timezoneName";
import type { NonStandardValuesGeneric } from "@/types/nonStandard/nonStandardValues";
import {
  _generateIcsComponent,
  type GenerateIcsComponentProps,
} from "./_component";

export const generateIcsTimezoneProp = <T extends NonStandardValuesGeneric>(
  timezoneProp: IcsTimezoneProp,
  options?: Pick<
    GenerateIcsComponentProps<IcsTimezoneProp, T>,
    "nonStandard" | "skipFormatLines"
  >
) =>
  _generateIcsComponent(timezoneProp, {
    icsComponent: timezoneProp.type,
    icsKeyMap: VTIMEZONE_PROP_TO_KEYS,
    generateValues: {
      // DTSTART is the onset written in the offset in use before it, TZOFFSETFROM (RFC 5545 §3.6.5).
      start: ({ icsKey, value }) =>
        generateIcsProperty(
          icsKey,
          value,
          generateIcsLocalOnlyDateTime(
            value.value,
            timezoneProp.offsetFrom.value
          )
        ),
      recurrenceRule: ({ value }) => generateIcsRecurrenceRule(value),
    },
    generateArrayValues: {
      // COMMENT and TZNAME may occur several times, each with its own LANGUAGE (RFC 5545 §3.6.5).
      comments: ({ icsKey, value }) => generateIcsText(icsKey, value),
      names: ({ icsKey, value }) => generateIcsTimezoneName(icsKey, value),
      // RDATE onsets are written in TZOFFSETFROM like DTSTART (RFC 5545 §3.6.5).
      recurrenceDates: ({ icsKey, value }) =>
        generateIcsProperty(
          icsKey,
          value,
          generateIcsLocalOnlyDateTime(
            value.value,
            timezoneProp.offsetFrom.value
          )
        ),
    },
    omitGenerateKeys: ["type"],
    nonStandard: options?.nonStandard,
    skipFormatLines: options?.skipFormatLines,
  });
