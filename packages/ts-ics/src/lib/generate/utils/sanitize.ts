// RFC 5545 3.1:
// CONTROL = %x00-08 / %x0A-1F / %x7F   ; all controls except HTAB
// biome-ignore lint/suspicious/noControlCharactersInRegex: matching control characters is the intent
const CONTROL_REGEX = /[\x00-\x08\x0A-\x1F\x7F]/g;

// A CRLF, a bare CR or a bare LF.
export const LINE_BREAK_REGEX = /\r\n|\r|\n/g;

// iana-token / x-name: ALPHA, DIGIT and "-" only.
const NAME_REGEX = /^[A-Za-z0-9-]+$/;

/** Replaces every line break with `replacement` and drops all other control characters. */
export const replaceLineBreaksAndControls = (
  value: string,
  replacement: string,
) => value.replace(LINE_BREAK_REGEX, replacement).replace(CONTROL_REGEX, "");

/** Throws if `name` is not a valid property or parameter name. */
export const assertIcsName = (name: string) => {
  if (!NAME_REGEX.test(name))
    throw new Error(
      `Invalid iCalendar property or parameter name: ${JSON.stringify(name)}`,
    );

  return name;
};
