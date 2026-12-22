import { EQUAL_SIGN } from "@/constants";

import { createRecord } from "./createRecord";

type RawOption = { property: string; value: string };

export const removeDoubleQuotesFromString = (str: string) => {
  if (str.startsWith('"') && str.endsWith('"')) {
    const result = str.slice(1, -1);
    return result;
  }
  return str;
};

// https://www.rfc-editor.org/rfc/rfc6868
// ^^ -> ^, ^n -> newline, ^' -> "; any other ^ is kept as is.
export const unescapeParameterValue = (str: string) =>
  str.replace(/\^([\^n'])/g, (_m, char: string) => {
    if (char === "n") return "\n";
    if (char === "'") return '"';
    return "^";
  });

export const getOptions = <TKey extends string>(optionsStrings: string[]) =>
  optionsStrings.map((option) => {
    const [property, ...valueArray] = option.split(EQUAL_SIGN);

    const value = valueArray.join(EQUAL_SIGN);

    return {
      // Parameter names are case-insensitive (RFC 5545 3.1).
      property: property.toUpperCase() as TKey,
      value: unescapeParameterValue(removeDoubleQuotesFromString(value)),
    };
  }, {});

export const reduceOptions = (options: RawOption[]) =>
  options.reduce<Record<string, string>>((prev, next) => {
    prev[next.property] = next.value;

    return prev;
  }, createRecord<string>());

export const splitOptions = (optionsStrings: string[]) =>
  reduceOptions(getOptions(optionsStrings));
