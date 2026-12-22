import { COMMA, EQUAL_SIGN, QUOTE, SEMICOLON } from "@/constants";

import { assertIcsName, replaceLineBreaksAndControls } from "./sanitize";

export type GenerateIcsOption = {
  key: string;
  /** Several values are written as a comma-separated list, each escaped and quoted on its own (RFC 5545 3.2). */
  value: string | readonly string[];
  /** Always wrap the value in double quotes, e.g. for URI or CAL-ADDRESS parameters (DIR, ALTREP, MEMBER, SENT-BY, ...). */
  quoted?: boolean;
};

export type GenerateIcsOptionsProps = GenerateIcsOption[];

// https://www.rfc-editor.org/rfc/rfc5545#section-3.1
// param-value = paramtext / quoted-string
// paramtext   = *SAFE-CHAR   ; any char except CONTROL, DQUOTE, ";", ":", ","
// quoted-string = DQUOTE *QSAFE-CHAR DQUOTE ; any char except CONTROL and DQUOTE
const NEEDS_QUOTES_REGEX = /[;:,]/;

// https://www.rfc-editor.org/rfc/rfc6868
// ^ -> ^^, newline -> ^n, " -> ^'
export const escapeIcsParameterValue = (value: string, quoted?: boolean) => {
  const escaped = replaceLineBreaksAndControls(
    value.replace(/\^/g, "^^"),
    "^n"
  ).replace(/"/g, "^'");

  if (quoted || NEEDS_QUOTES_REGEX.test(escaped))
    return `${QUOTE}${escaped}${QUOTE}`;

  return escaped;
};

const generateIcsOptionValue = (option: GenerateIcsOption) =>
  typeof option.value === "string"
    ? escapeIcsParameterValue(option.value, option.quoted)
    : option.value
        .map((value) => escapeIcsParameterValue(value, option.quoted))
        .join(COMMA);

export const generateIcsOptions = (options: GenerateIcsOptionsProps) => {
  if (options.length < 1) return;

  return `${options
    .map(
      (option) =>
        `${assertIcsName(option.key)}${EQUAL_SIGN}${generateIcsOptionValue(
          option
        )}`
    )
    .join(SEMICOLON)}`;
};
