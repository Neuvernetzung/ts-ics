import { CRLF_BREAK, CRLF_BREAK_REGEX, MAX_LINE_LENGTH } from "@/constants";

const FOLD_BREAK = `${CRLF_BREAK} `;

const LINE_FEED = 0x0a;
const MAX_ONE_BYTE_CODE_UNIT = 0x7f;
const MAX_TWO_BYTE_CODE_UNIT = 0x7ff;
const MIN_HIGH_SURROGATE = 0xd800;
const MAX_HIGH_SURROGATE = 0xdbff;
const MIN_LOW_SURROGATE = 0xdc00;
const MAX_LOW_SURROGATE = 0xdfff;
// Generated lines never contain a raw line feed (text is escaped and
// formatIcsLine strips line breaks), but formatLines may be called with
// unescaped text directly; reserve two bytes for its "\n" escape then.
const LINE_FEED_LENGTH = 2;
// A surrogate pair (a code point outside the BMP) is four bytes in UTF-8.
const SURROGATE_PAIR_LENGTH = 4;
// No code unit takes more than three bytes (a surrogate pair takes four for
// two units), so a line of at most this many code units never needs folding.
const MAX_UNFOLDED_CODE_UNITS = Math.floor(MAX_LINE_LENGTH / 3);

const isAsciiWithoutLineFeed = (line: string): boolean => {
  for (let i = 0; i < line.length; i++) {
    const codeUnit = line.charCodeAt(i);
    if (codeUnit > MAX_ONE_BYTE_CODE_UNIT || codeUnit === LINE_FEED)
      return false;
  }
  return true;
};

const isSurrogatePairAt = (line: string, index: number): boolean => {
  const high = line.charCodeAt(index);
  if (high < MIN_HIGH_SURROGATE || high > MAX_HIGH_SURROGATE) return false;
  const low = line.charCodeAt(index + 1);
  return low >= MIN_LOW_SURROGATE && low <= MAX_LOW_SURROGATE;
};

const getCodeUnitLength = (codeUnit: number): number => {
  if (codeUnit === LINE_FEED) return LINE_FEED_LENGTH;
  if (codeUnit <= MAX_ONE_BYTE_CODE_UNIT) return 1;
  if (codeUnit <= MAX_TWO_BYTE_CODE_UNIT) return 2;
  // Other BMP characters and lone surrogates (encoded as U+FFFD).
  return 3;
};

/**
 * Folds a single content line (without its line break) into lines of at most
 * 75 UTF-8 octets, RFC 5545 3.1. The continuation space counts towards the
 * limit and a surrogate pair is never split.
 */
export const foldLine = (line: string): string => {
  if (line.length <= MAX_UNFOLDED_CODE_UNITS) return line;
  if (line.length <= MAX_LINE_LENGTH && isAsciiWithoutLineFeed(line))
    return line;

  let folded = "";
  let segmentStart = 0;
  let segmentLength = 0;
  let index = 0;

  while (index < line.length) {
    const isPair = isSurrogatePairAt(line, index);
    const charLength = isPair
      ? SURROGATE_PAIR_LENGTH
      : getCodeUnitLength(line.charCodeAt(index));

    if (segmentLength + charLength > MAX_LINE_LENGTH) {
      folded += `${line.slice(segmentStart, index)}${FOLD_BREAK}`;
      segmentStart = index;
      segmentLength = 1;
    }

    segmentLength += charLength;
    index += isPair ? 2 : 1;
  }

  return folded + line.slice(segmentStart);
};

/** Folds every CRLF-separated line of an already generated document. */
export const formatLines = (lines: string) =>
  lines.split(CRLF_BREAK_REGEX).map(foldLine).join(CRLF_BREAK);
