import type { IcsRequestStatus } from "@/types";

import { escapeTextString } from "../utils/escapeText";
import { generateIcsProperty } from "./property";

/**
 * Writes one REQUEST-STATUS line, `statcode ";" statdesc [";" extdata]`, with its `LANGUAGE` and
 * other parameters (RFC 5545 §3.8.8.3).
 */
export const generateIcsRequestStatus = (
  icsKey: string,
  requestStatus: IcsRequestStatus
) => {
  const { code, description, data } = requestStatus.value;

  const value = [code, escapeTextString(description)];
  if (data !== undefined) value.push(escapeTextString(data));

  return generateIcsProperty(
    icsKey,
    requestStatus,
    value.join(";"),
    [
      requestStatus.language && {
        key: "LANGUAGE",
        value: requestStatus.language,
      },
    ].filter((v) => !!v)
  );
};
