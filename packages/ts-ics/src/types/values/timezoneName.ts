import type { IcsProperty } from "./property";

/**
 * TZNAME: a name for a timezone sub-component, e.g. `CET`, with the `LANGUAGE` parameter
 * (RFC 5545 §3.8.3.2). It may occur several times, e.g. once per language.
 */
export type IcsTimezoneName = IcsProperty<string> & {
  /** LANGUAGE: language of the name, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};
