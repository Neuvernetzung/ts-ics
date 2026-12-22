import { CRLF_BREAK } from "@/constants";
import type { IcsComponent } from "@/constants/keys";
import { foldLine } from "./formatLines";

// RFC 5545 3.1: a content line ends with CRLF and its value never contains
// a raw CR or LF. Values that may carry line breaks (TEXT, parameters) are
// escaped beforehand; any break left over would start a new, injected line.
const LINE_BREAK_CHARS_REGEX = /[\r\n]/g;

// Each line is folded on its own (RFC 5545 3.1), so no pass over the whole
// document is needed afterwards.
export const formatIcsLine = (line: string) =>
  `${foldLine(line.replace(LINE_BREAK_CHARS_REGEX, ""))}${CRLF_BREAK}`;

export const generateIcsLine = (
  key: string,
  value: string | number | undefined | null,
  options?: string
) => {
  // A missing value produces no line at all, never "KEY:undefined".
  if (value === undefined || value === null) return "";

  if (!options) return formatIcsLine(`${key}:${value}`);

  return formatIcsLine(`${key};${options}:${value}`);
};

export const getIcsStartLine = (component: IcsComponent) =>
  formatIcsLine(`BEGIN:${component}`);

export const getIcsEndLine = (component: IcsComponent) =>
  formatIcsLine(`END:${component}`);
