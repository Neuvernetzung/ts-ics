/**
 * Parameters of a content line, keyed by their upper-case name (RFC 5545 3.1, 3.2).
 * A parameter with several values (`MEMBER="mailto:a@x.de","mailto:b@x.de"`) or one that
 * occurs more than once is an array; every other parameter is a string. Unknown IANA and
 * X- parameters are kept.
 */
export type LineOptions = Record<string, string | string[]>;

export type Line = { value: string; options?: LineOptions };
