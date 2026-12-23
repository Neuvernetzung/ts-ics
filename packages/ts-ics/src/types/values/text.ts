import type { ConvertLineType, ParseLineType } from "../parse";
import type { IcsProperty } from "./property";

/**
 * A TEXT property that allows the `ALTREP` and `LANGUAGE` parameters: COMMENT, DESCRIPTION,
 * LOCATION and SUMMARY (RFC 5545 §3.8.1).
 */
export type IcsText = IcsProperty<string> & {
  /** ALTREP: URI of an alternate representation of the text, e.g. an HTML version (RFC 5545 §3.2.1). */
  altRep?: string;
  /** LANGUAGE: language of the text, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};

export type ConvertText = ConvertLineType<IcsText>;

export type ParseText = ParseLineType<IcsText>;
