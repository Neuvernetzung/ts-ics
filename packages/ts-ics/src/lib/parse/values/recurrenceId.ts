import type { IcsRecurrenceId } from "@/types/values/recurrenceId";

import { convertIcsTimeStamp } from "./timeStamp";
import type { ConvertRecurrenceId } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { standardValidate } from "../utils/standardValidate";

export const convertIcsRecurrenceId: ConvertRecurrenceId = (
  schema,
  line,
  options
) =>
  standardValidate(schema, {
    value: convertIcsTimeStamp(undefined, line, options),
    range: getLineOptionValue(line.options, "RANGE") as IcsRecurrenceId["range"],
  });
