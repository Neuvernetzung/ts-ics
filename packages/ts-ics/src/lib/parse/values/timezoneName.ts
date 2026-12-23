import type { IcsTimezoneName, Line } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { unescapeTextString } from "../utils/unescapeText";

/** Converts one TZNAME line, a TEXT value, with its `LANGUAGE` and other parameters (RFC 5545 §3.8.3.2). */
export const convertIcsTimezoneName = (line: Line): IcsTimezoneName => {
  const name: IcsTimezoneName = { value: unescapeTextString(line.value) };

  const language = getLineOptionValue(line.options, "LANGUAGE");
  if (language !== undefined) name.language = language;

  return {
    ...name,
    ...getIcsOtherParameters(line.options, ["LANGUAGE"]),
  };
};
