import type {
  GenerateNonStandardValues,
  NonStandardValuesGeneric,
} from "@/types/nonStandard/nonStandardValues";
import { generateIcsLine } from "../utils/addLine";
import { generateIcsOptions } from "../utils/generateOptions";
import { assertIcsName } from "../utils/sanitize";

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
      nonStandardValuesString += generateIcsLine(
        assertIcsName(toUpperCase(key)),
        value?.toString()
      );
      return;
    }

    const line = option.generate(value);

    if (!line) return;

    nonStandardValuesString += generateIcsLine(
      assertIcsName(option.name),
      line.value,
      line.options
        ? generateIcsOptions(
            Object.entries(line.options).map(([key, value]) => ({ key, value }))
          )
        : undefined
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
