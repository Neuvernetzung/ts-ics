import type { IcsProperty } from "./property";

/** The value of a REQUEST-STATUS line: `statcode ";" statdesc [";" extdata]` (RFC 5545 §3.8.8.3). */
export type IcsRequestStatusValue = {
  /** The hierarchical status code, e.g. `2.0` or `3.1` (RFC 5546 §3.6). */
  code: string;
  /** A text description of the status. */
  description: string;
  /** Text data related to the status, e.g. the offending property. */
  data?: string;
};

/**
 * REQUEST-STATUS: the status of a scheduling request, with the `LANGUAGE` parameter
 * (RFC 5545 §3.8.8.3). The property may occur several times.
 */
export type IcsRequestStatus = IcsProperty<IcsRequestStatusValue> & {
  /** LANGUAGE: language of the description and data, e.g. `de-DE` (RFC 5545 §3.2.10). */
  language?: string;
};
