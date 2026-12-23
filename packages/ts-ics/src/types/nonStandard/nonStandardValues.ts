import type { StandardSchemaV1 } from "@standard-schema/spec";
import type { Line } from "../line";

export type NonStandardValueName = `X-${string}`;

// biome-ignore lint/suspicious/noExplicitAny: <Generic lässt sich aktuell nicht besser darstellen>
export type NonStandardValuesGeneric = Record<string, any>;

/** What `convert` of a `nonStandard` parse option receives. */
export type ConvertNonStandardValueProps = {
  /**
   * The last occurrence of the property. If the property occurs more than once, earlier
   * occurrences are not included here: use `lines` to keep them.
   */
  line: Line;
  /**
   * Every occurrence of the property in input order (RFC 5545 §3.6: `x-prop` MAY occur more than once).
   * Never empty; its last entry is `line`.
   */
  lines: Line[];
};

export type ParseNonStandardValue<TValue = unknown> = {
  name: NonStandardValueName;
  /**
   * Converts the property into the value stored under this key. Called once per component, even if
   * the property occurs more than once: `line` is the last occurrence, `lines` every occurrence in input order.
   *
   * @example
   * convert: ({ line }) => line.value // last occurrence
   * convert: ({ lines }) => lines.map((line) => line.value) // every occurrence
   */
  convert: (props: ConvertNonStandardValueProps) => TValue;
  /** Validates the value returned by `convert`. */
  schema?: StandardSchemaV1<TValue>;
};

export type ParseNonStandardValues<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  [K in keyof TNonStandardValues]: ParseNonStandardValue<TNonStandardValues[K]>;
};

export type GenerateNonStandardValue<TValue = unknown> = {
  name: NonStandardValueName;
  /** Returns the line to write, an array to write one line per entry, or `undefined`/`null` to write nothing. */
  generate: (value: TValue) => Line | Line[] | undefined | null;
};

export type GenerateNonStandardValues<
  TNonStandardValues extends NonStandardValuesGeneric
> = {
  [K in keyof TNonStandardValues]: GenerateNonStandardValue<
    TNonStandardValues[K]
  >;
};
