import type { IcsRequestStatus, Line } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { unescapeTextString } from "../utils/unescapeText";

/**
 * Splits a value at the first `limit - 1` unescaped SEMICOLONs; the rest stays in the last part,
 * so extra SEMICOLONs in the data of lenient writers are kept.
 */
const splitAtUnescapedSemicolons = (value: string, limit: number) => {
  const parts: string[] = [];
  let start = 0;

  for (let i = 0; i < value.length && parts.length < limit - 1; i++) {
    const char = value[i];

    if (char === "\\") {
      i++;
      continue;
    }

    if (char === ";") {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }

  parts.push(value.slice(start));

  return parts;
};

/**
 * Converts one REQUEST-STATUS line, `statcode ";" statdesc [";" extdata]`, with its `LANGUAGE` and
 * other parameters (RFC 5545 §3.8.8.3). Description and data are TEXT and unescaped.
 * A line without a status code is dropped.
 */
export const convertIcsRequestStatus = (
  line: Line
): IcsRequestStatus | undefined => {
  const [code, description, data] = splitAtUnescapedSemicolons(line.value, 3);

  const trimmedCode = code.trim();
  if (trimmedCode === "") return undefined;

  const requestStatus: IcsRequestStatus = {
    value: {
      code: trimmedCode,
      description: unescapeTextString(description ?? ""),
    },
  };

  if (data !== undefined) requestStatus.value.data = unescapeTextString(data);

  const language = getLineOptionValue(line.options, "LANGUAGE");
  if (language !== undefined) requestStatus.language = language;

  return {
    ...requestStatus,
    ...getIcsOtherParameters(line.options, ["LANGUAGE"]),
  };
};
