import type { ConvertOrganizer } from "@/types/values/organizer";

import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { replaceMailTo } from "../utils/replaceMailTo";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.4.3).
const ORGANIZER_PARAMETERS = ["CN", "DIR", "LANGUAGE", "SENT-BY"] as const;

export const convertIcsOrganizer: ConvertOrganizer = (schema, line) => {
  const sentBy = getLineOptionValue(line.options, "SENT-BY");

  return standardValidate(schema, {
    name: getLineOptionValue(line.options, "CN"),
    dir: getLineOptionValue(line.options, "DIR"),
    sentBy: sentBy ? replaceMailTo(sentBy) : undefined,
    email: replaceMailTo(line.value),
    language: getLineOptionValue(line.options, "LANGUAGE"),
    ...getIcsOtherParameters(line.options, ORGANIZER_PARAMETERS),
  });
};
