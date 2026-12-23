import type { IcsProperty } from "./property";

/**
 * One CATEGORIES line: a list of categories with the `LANGUAGE` parameter (RFC 5545 §3.8.1.2).
 * The property may occur several times, each line with its own language.
 */
export type IcsCategories = IcsProperty<string[]> & {
  /** LANGUAGE: language of the categories, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};
