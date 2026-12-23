import type { IcsRelatedTo, Line } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";

/**
 * Converts one RELATED-TO line with its `RELTYPE` and other parameters (RFC 5545 §3.8.4.5).
 * The value is kept as it is written, like UID, so it matches the UID it refers to.
 * A line without a value is dropped.
 */
export const convertIcsRelatedTo = (line: Line): IcsRelatedTo | undefined => {
  if (line.value === "") return undefined;

  const relatedTo: IcsRelatedTo = { value: line.value };

  // RELTYPE values are case-insensitive (RFC 5545 §3.2): PARENT, CHILD, SIBLING, iana-token or x-name.
  const relationType = getLineOptionValue(line.options, "RELTYPE");
  if (relationType !== undefined)
    relatedTo.relationType = relationType.toUpperCase();

  return {
    ...relatedTo,
    ...getIcsOtherParameters(line.options, ["RELTYPE"]),
  };
};
