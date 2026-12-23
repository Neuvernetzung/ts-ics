import type { IcsProperty } from "./property";

/**
 * One RESOURCES line: a list of resources, e.g. `PROJECTOR`, with the `ALTREP` and `LANGUAGE`
 * parameters (RFC 5545 §3.8.1.10). The property may occur several times, each line with its own parameters.
 */
export type IcsResources = IcsProperty<string[]> & {
  /** ALTREP: URI of an alternate representation of the resources (RFC 5545 §3.2.1). */
  altRep?: string;
  /** LANGUAGE: language of the resources, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};
