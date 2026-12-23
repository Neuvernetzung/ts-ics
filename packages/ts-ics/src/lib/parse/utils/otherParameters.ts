import type { IcsOtherParameters, LineOptions } from "@/types";
import { valueIsNonStandard } from "@/utils/nonStandardValue";

import { createRecord } from "./createRecord";

/**
 * Collects the parameters a value has no typed field for (`other-param`, RFC 5545 §3.2, §3.8):
 * X- parameters go into `nonStandard`, all others into `iana`. `known` lists the upper-case names
 * the value converter reads itself. Empty groups are left out, so the result can be spread.
 */
export const getIcsOtherParameters = (
  options: LineOptions | undefined,
  known: readonly string[]
): IcsOtherParameters => {
  if (!options) return {};

  let nonStandard: LineOptions | undefined;
  let iana: LineOptions | undefined;

  for (const [name, value] of Object.entries(options)) {
    if (known.includes(name)) continue;

    const copy = Array.isArray(value) ? [...value] : value;

    if (valueIsNonStandard(name)) {
      nonStandard ??= createRecord<string | string[]>();
      nonStandard[name] = copy;
      continue;
    }

    iana ??= createRecord<string | string[]>();
    iana[name] = copy;
  }

  return {
    ...(nonStandard && { nonStandard }),
    ...(iana && { iana }),
  };
};
