import type { IcsResources, Line } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { splitIcsTextList } from "./categories";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.1.10).
const RESOURCES_PARAMETERS = ["ALTREP", "LANGUAGE"] as const;

/**
 * Converts one RESOURCES line, a COMMA-separated list of TEXT values, with its `ALTREP`, `LANGUAGE`
 * and other parameters (RFC 5545 §3.8.1.10). A line without any resource is dropped.
 */
export const convertIcsResources = (line: Line): IcsResources | undefined => {
  const value = splitIcsTextList(line.value).filter((value) => value !== "");
  if (value.length === 0) return undefined;

  const resources: IcsResources = { value };

  const altRep = getLineOptionValue(line.options, "ALTREP");
  const language = getLineOptionValue(line.options, "LANGUAGE");

  if (altRep !== undefined) resources.altRep = altRep;
  if (language !== undefined) resources.language = language;

  return {
    ...resources,
    ...getIcsOtherParameters(line.options, RESOURCES_PARAMETERS),
  };
};
