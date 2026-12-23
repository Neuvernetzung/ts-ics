import type { IcsProperty, Line } from "@/types";

import { getIcsOtherParameters } from "../utils/otherParameters";

/**
 * Wraps a converted value with the parameters of its line that have no typed field
 * (`other-param`, RFC 5545 §3.2). `known` lists the upper-case names the caller reads itself.
 */
export const convertIcsProperty = <TValue>(
  line: Line,
  value: TValue,
  known: readonly string[] = []
): IcsProperty<TValue> => ({
  value,
  ...getIcsOtherParameters(line.options, known),
});
