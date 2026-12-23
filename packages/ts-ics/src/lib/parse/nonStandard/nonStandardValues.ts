import type { IcsUnknownProperty } from "@/types";
import type {
  NonStandardValuesGeneric,
  ParseNonStandardValue,
  ParseNonStandardValues,
} from "@/types/nonStandard/nonStandardValues";
import { createRecord } from "../utils/createRecord";
import { standardValidate } from "../utils/standardValidate";

const findNonStandardOption = (
  name: string,
  nonStandardOptions?: ParseNonStandardValues<NonStandardValuesGeneric>
): [string, ParseNonStandardValue] | undefined => {
  if (!nonStandardOptions) return undefined;

  const upperCaseName = name.toUpperCase();

  for (const key of Object.keys(nonStandardOptions)) {
    const option = nonStandardOptions[key];
    if (option.name.toUpperCase() === upperCaseName) return [key, option];
  }

  return undefined;
};

/**
 * Converts the X- properties of a component (RFC 5545 §3.8.8.2) into `nonStandard`.
 *
 * - A property with a `nonStandard` option is converted by it and stored under the option's key;
 *   if it occurs more than once, the last occurrence wins.
 * - Every other X- property is kept as `IcsUnknownProperty[]` under its camel-cased name without
 *   the `X-` prefix (`X-WR-CALNAME` → `wrCalname`), with all occurrences, parameters and its exact name,
 *   so it is generated again unchanged.
 *
 * `nonStandard` is only set if there is at least one X- property.
 */
export const convertNonStandardValues = <
  T extends { nonStandard?: NonStandardValuesGeneric },
  TNonStandardValues extends NonStandardValuesGeneric
>(
  base: T,
  properties: IcsUnknownProperty[],
  nonStandardOptions?: ParseNonStandardValues<TNonStandardValues>
) => {
  if (properties.length === 0) return base as T & {
    nonStandard?: TNonStandardValues;
  };

  const finalNonStandardValues: NonStandardValuesGeneric = createRecord();

  for (const property of properties) {
    const nonStandardOption = findNonStandardOption(
      property.name,
      nonStandardOptions
    );

    if (nonStandardOption) {
      const [key, option] = nonStandardOption;
      const value = option.convert(property);

      finalNonStandardValues[key] = option.schema
        ? standardValidate(option.schema, value)
        : value;
      continue;
    }

    const key = toCamelCase(property.name);

    // A configured option with the same key takes precedence.
    if (nonStandardOptions && Object.hasOwn(nonStandardOptions, key)) continue;

    const existing = finalNonStandardValues[key];

    if (Array.isArray(existing)) {
      existing.push(property);
      continue;
    }

    finalNonStandardValues[key] = [property];
  }

  base.nonStandard = finalNonStandardValues;

  return base as T & { nonStandard: TNonStandardValues };
};

const toCamelCase = (prop: string): string => {
  const propWithoutPrefix = prop.startsWith("X-") ? prop.slice(2) : prop;

  let result = "";
  let capitalizeNext = false;

  for (const char of propWithoutPrefix) {
    if (char === "-") {
      capitalizeNext = true;
    } else {
      result += capitalizeNext ? char.toUpperCase() : char.toLowerCase();
      capitalizeNext = false;
    }
  }

  return result;
};
