import type { ConvertText, IcsText } from "@/types/values/text";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";
import { unescapeTextString } from "../utils/unescapeText";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.1).
const TEXT_PARAMETERS = ["ALTREP", "LANGUAGE"] as const;

export const convertIcsText: ConvertText = (schema, line) => {
  const altRep = getLineOptionValue(line.options, "ALTREP");
  const language = getLineOptionValue(line.options, "LANGUAGE");

  const text: IcsText = { value: unescapeTextString(line.value) };

  if (altRep !== undefined) text.altRep = altRep;
  if (language !== undefined) text.language = language;

  return standardValidate(schema, {
    ...text,
    ...getIcsOtherParameters(line.options, TEXT_PARAMETERS),
  });
};
