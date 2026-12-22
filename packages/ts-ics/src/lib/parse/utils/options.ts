import { COMMA, EQUAL_SIGN, QUOTE } from "@/constants";
import type { LineOptions } from "@/types";

import { createRecord } from "./createRecord";

export const removeDoubleQuotesFromString = (str: string) => {
  if (str.length >= 2 && str.startsWith(QUOTE) && str.endsWith(QUOTE)) {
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

// https://www.rfc-editor.org/rfc/rfc5545#section-3.2
// param = param-name "=" param-value *("," param-value)
// A quoted param-value may itself contain ",", so the values are split outside quotes
// and every value is unquoted and unescaped on its own.
export const splitParameterValues = (rawValue: string): string[] => {
  const values: string[] = [];
  let isInsideQuotes = false;
  let start = 0;

  for (let i = 0; i < rawValue.length; i += 1) {
    const char = rawValue.charAt(i);

    if (char === QUOTE) {
      isInsideQuotes = !isInsideQuotes;
      continue;
    }

    if (char === COMMA && !isInsideQuotes) {
      values.push(rawValue.slice(start, i));
      start = i + 1;
    }
  }

  values.push(rawValue.slice(start));

  return values.map((value) =>
    unescapeParameterValue(removeDoubleQuotesFromString(value))
  );
};

export type ParsedParameter = { name: string; values: string[] };

export const parseParameter = (parameter: string): ParsedParameter => {
  const index = parameter.indexOf(EQUAL_SIGN);

  const name = index === -1 ? parameter : parameter.slice(0, index);
  const rawValue = index === -1 ? "" : parameter.slice(index + 1);

  // Parameter names are case-insensitive (RFC 5545 3.1).
  return { name: name.toUpperCase(), values: splitParameterValues(rawValue) };
};

/**
 * Parses the parameters of a content line (RFC 5545 3.2). A parameter with one value is
 * kept as a string, one with several values (`MEMBER="a","b"`) as an array. A parameter
 * that occurs more than once keeps all its values. Unknown IANA and X- parameters are kept.
 */
export const splitOptions = (parameterStrings: string[]): LineOptions => {
  const options = createRecord<string | string[]>();

  for (const parameterString of parameterStrings) {
    const { name, values } = parseParameter(parameterString);

    const existing = options[name];

    const merged =
      existing === undefined
        ? values
        : [...(Array.isArray(existing) ? existing : [existing]), ...values];

    options[name] = merged.length === 1 ? merged[0] : merged;
  }

  return options;
};

/**
 * Returns all values of a parameter as an array, e.g. for MEMBER, DELEGATED-FROM or
 * DELEGATED-TO (RFC 5545 3.2.4, 3.2.5, 3.2.11). The name is matched case-insensitively.
 */
export const getLineOptionValues = (
  options: LineOptions | undefined,
  name: string
): string[] | undefined => {
  const value = options?.[name.toUpperCase()];

  if (value === undefined) return undefined;

  return Array.isArray(value) ? value : [value];
};

/**
 * Returns a single-valued parameter as a string. If the input carries several values
 * (e.g. an unquoted `CN=Doe, John`, which RFC 5545 3.1 does not allow), they are joined
 * with "," again, so no text is lost. The name is matched case-insensitively.
 */
export const getLineOptionValue = (
  options: LineOptions | undefined,
  name: string
): string | undefined => {
  const value = options?.[name.toUpperCase()];

  if (value === undefined) return undefined;

  return Array.isArray(value) ? value.join(COMMA) : value;
};
