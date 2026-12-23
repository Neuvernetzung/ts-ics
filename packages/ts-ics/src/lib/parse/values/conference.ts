import type { IcsConference, Line } from "@/types";
import { getLineOptionValue, getLineOptionValues } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";

// Parameters read into typed fields; all others are kept as other parameters (RFC 7986 §5.11).
const CONFERENCE_PARAMETERS = ["VALUE", "FEATURE", "LABEL", "LANGUAGE"] as const;

/**
 * Converts one CONFERENCE line, a URI, with its `FEATURE`, `LABEL`, `LANGUAGE` and other parameters
 * (RFC 7986 §5.11). A line without a value is dropped.
 */
export const convertIcsConference = (
  line: Line
): IcsConference | undefined => {
  if (line.value === "") return undefined;

  const conference: IcsConference = { value: line.value };

  // FEATURE values are case-insensitive (RFC 5545 §3.2): AUDIO, CHAT, FEED, …, iana-token or x-name.
  const features = getLineOptionValues(line.options, "FEATURE")
    ?.filter((value) => value !== "")
    .map((value) => value.toUpperCase());
  const label = getLineOptionValue(line.options, "LABEL");
  const language = getLineOptionValue(line.options, "LANGUAGE");

  if (features && features.length > 0) conference.features = features;
  if (label !== undefined) conference.label = label;
  if (language !== undefined) conference.language = language;

  return {
    ...conference,
    ...getIcsOtherParameters(line.options, CONFERENCE_PARAMETERS),
  };
};
