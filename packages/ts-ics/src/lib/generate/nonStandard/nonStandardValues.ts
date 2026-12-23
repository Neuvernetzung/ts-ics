import type {
  GenerateNonStandardValues,
  NonStandardValuesGeneric,
} from "@/types/nonStandard/nonStandardValues";
import type { IcsUnknownProperty } from "@/types";
import { generateIcsLine } from "../utils/addLine";
import { generateIcsOptions } from "../utils/generateOptions";
import { getIcsLineOptions } from "../utils/otherParameters";
import { assertIcsName } from "../utils/sanitize";

const isIcsUnknownProperty = (
  value: unknown
): value is Partial<IcsUnknownProperty> & { value: string } =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { value?: unknown }).value === "string";

/** Writes an unconfigured X- value: a kept property with its own name and parameters, or a plain value. */
const generateUnknownNonStandardValue = (key: string, value: unknown) => {
  if (value === undefined || value === null) return "";

  if (isIcsUnknownProperty(value))
    return generateIcsLine(
      assertIcsName(value.name ?? toUpperCase(key)),
      value.value,
      generateIcsOptions(getIcsLineOptions(value.options))
    );

  return generateIcsLine(assertIcsName(toUpperCase(key)), String(value));
};

/**
 * Writes the `nonStandard` values of a component. Values with a `nonStandard` option are written by
 * its `generate` function, one line per entry if it returns an array. All others are written as X- properties:
 * an `IcsUnknownProperty` (as parsed) keeps its name and parameters, an array writes one line per entry,
 * any other value is written as a string under the upper-cased key with an `X-` prefix (`isCustomer` → `X-IS-CUSTOMER`).
 */
export const generateNonStandardValues = <T extends NonStandardValuesGeneric>(
  nonStandardValues?: T,
  nonStandardOptions?: GenerateNonStandardValues<T>
): string => {
  if (!nonStandardValues) return "";

  let nonStandardValuesString = "";

  Object.entries(nonStandardValues).forEach(([key, value]) => {
    // Own keys only: `constructor`, `toString` etc. must not resolve to Object.prototype members.
    const option =
      nonStandardOptions && Object.hasOwn(nonStandardOptions, key)
        ? nonStandardOptions[key]
        : undefined;

    if (!option) {
      for (const entry of Array.isArray(value) ? value : [value])
        nonStandardValuesString += generateUnknownNonStandardValue(key, entry);
      return;
    }

    const lines = option.generate(value);

    if (!lines) return;

    for (const line of Array.isArray(lines) ? lines : [lines])
      nonStandardValuesString += generateIcsLine(
        assertIcsName(option.name),
        line.value,
        generateIcsOptions(getIcsLineOptions(line.options))
      );
  });

  return nonStandardValuesString;
};

const toUpperCase = (prop: string): string => {
  let result = "X-";

  for (const char of prop) {
    if (char === char.toUpperCase()) {
      result += "-";
    }
    result += char.toUpperCase();
  }

  return result;
};
