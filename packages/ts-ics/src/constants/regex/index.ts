import { OBJECT_END, OBJECT_START } from "../keys";

// RFC 5545 3.1, 3.4, 3.6: BEGIN/END only delimit a component when they form
// their own content line. Anchor them to the start and end of a line so that
// "BEGIN:"/"END:" inside a property value (e.g. a SUMMARY) is left untouched.
// Folded continuation lines start with whitespace, so they never match.
const LINE_START = "(?<=^|[\\r\\n])";
const LINE_END = "[ \\t]*(?=[\\r\\n]|$)";

const createDelimiter = (type: string, key: string) =>
  `${LINE_START}${type}:${key}${LINE_END}`;

export const createGetRegex = (key: string) =>
  new RegExp(
    `${createDelimiter(OBJECT_START, key)}([\\s\\S]*?)${createDelimiter(OBJECT_END, key)}`,
    "gi"
  );

export const createReplaceRegex = (key: string) =>
  new RegExp(
    `${createDelimiter(OBJECT_START, key)}|${createDelimiter(OBJECT_END, key)}`,
    "gi"
  );
