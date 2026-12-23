import type { IcsRecurrenceId } from "@/types/values/recurrenceId";

import { convertIcsDateObject } from "./timeStamp";
import { getIcsOtherParameters } from "../utils/otherParameters";
import type { ConvertRecurrenceId } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.4.4).
const RECURRENCE_ID_PARAMETERS = ["RANGE", "TZID", "VALUE"] as const;

export const convertIcsRecurrenceId: ConvertRecurrenceId = (
  schema,
  line,
  options
) =>
  standardValidate(schema, {
    // The parameters belong to the RECURRENCE-ID, not to the date inside it.
    value: convertIcsDateObject(line, options),
    range: getLineOptionValue(line.options, "RANGE") as IcsRecurrenceId["range"],
    ...getIcsOtherParameters(line.options, RECURRENCE_ID_PARAMETERS),
  });
