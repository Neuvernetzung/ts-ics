import type { ConvertOrganizer } from "@/types/values/organizer";
import type { CalAddressUri } from "@/types/values/calAddress";

import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.4.3).
const ORGANIZER_PARAMETERS = ["CN", "DIR", "LANGUAGE", "SENT-BY"] as const;

export const convertIcsOrganizer: ConvertOrganizer = (schema, line) =>
  // CAL-ADDRESSes (RFC 5545 §3.3.3) are kept as complete URIs, including their scheme;
  // a value without a scheme is not changed, schemas can reject it.
  standardValidate(schema, {
    name: getLineOptionValue(line.options, "CN"),
    dir: getLineOptionValue(line.options, "DIR"),
    sentBy: getLineOptionValue(line.options, "SENT-BY") as
      | CalAddressUri
      | undefined,
    uri: line.value as CalAddressUri,
    language: getLineOptionValue(line.options, "LANGUAGE"),
    ...getIcsOtherParameters(line.options, ORGANIZER_PARAMETERS),
  });
