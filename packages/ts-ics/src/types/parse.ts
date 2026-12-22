import type { StandardSchemaV1 } from "@standard-schema/spec";
import type { Line } from "./line";

/** An unfolded content line (RFC 5545 3.1) with its upper-cased property name. */
export type IcsContentLine = {
  property: string;
  line: Line;
  /** Physical line (1-based) the content line starts on. */
  lineNumber: number;
};

/**
 * A component delimited by `BEGIN`/`END` (RFC 5545 3.4, 3.6), including unknown IANA and X- components.
 * The root returned by `parseIcsComponentTree` has the name `""` and holds the top-level components.
 */
export type IcsComponentNode = {
  /** Upper-cased component name, e.g. `VEVENT`. */
  name: string;
  /** Physical line (1-based) of the `BEGIN` line, `0` for the root. */
  lineNumber: number;
  properties: IcsContentLine[];
  components: IcsComponentNode[];
};

/** A component as raw ICS string or as an already parsed component node. */
export type IcsComponentInput = string | IcsComponentNode;

export type ConvertComponentType<TType, TOptions = undefined> = (
  schema: StandardSchemaV1<TType> | undefined,
  input: IcsComponentInput,
  options?: TOptions
) => TType;

export type ParseComponentType<TType, TOptions = undefined> = (
  input: IcsComponentInput,
  options?: TOptions
) => TType;

export type ConvertLineType<TType, TOptions = undefined> = (
  schema: StandardSchemaV1<TType> | undefined,
  line: Line,
  options?: TOptions
) => TType;

export type ParseLineType<TType, TOptions = undefined> = (
  line: Line,
  options?: TOptions
) => TType;
