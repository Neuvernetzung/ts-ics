import { BREAK_REGEX, LF_BREAK } from "../../../constants";

const startsWithWhiteSpace = (value: string): boolean => {
  const code = value.charCodeAt(0);
  return code === 32 || code === 9; // " " or "\t"
};

// A content line starts with a name (RFC 5545 3.1: ALPHA / DIGIT / "-", case-insensitive) followed by ":" or ";".
const NEW_VALUE_REGEX = /^[A-Za-z0-9-]+[:;]/;

/** An unfolded content line and the physical line (1-based) it starts on. */
export type SplitLine = { text: string; lineNumber: number };

/**
 * Splits the input into physical lines and unfolds them into content lines (RFC 5545 3.1).
 * Lines that do not start a new content line are lenient continuations of the previous value.
 */
export const splitLinesWithNumbers = (str: string): SplitLine[] => {
  const lines: SplitLine[] = [];

  const rawLines = str.split(BREAK_REGEX);

  // remove forgotten leading linebreaks
  let startIndex = 0;
  while (startIndex < rawLines.length && rawLines[startIndex] === "")
    startIndex += 1;

  // remove forgotten trailing linebreaks #130
  let endIndex = rawLines.length;
  while (endIndex > startIndex && rawLines[endIndex - 1] === "") endIndex -= 1;

  for (let i = startIndex; i < endIndex; ) {
    let line = rawLines[i];
    const lineNumber = i + 1;
    i += 1;

    while (i < endIndex) {
      const next = rawLines[i];

      if (next === "") {
        // handle multiple breaks
        line += LF_BREAK;
      } else if (startsWithWhiteSpace(next)) {
        line += next.substring(1);
      } else if (!NEW_VALUE_REGEX.test(next)) {
        line += LF_BREAK;
        line += next;
      } else break;

      i += 1;
    }

    if (line !== "") lines.push({ text: line, lineNumber });
  }

  return lines;
};

export const splitLines = (str: string) =>
  splitLinesWithNumbers(str).map(({ text }) => text);
