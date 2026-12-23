import type { Line, LineOptions } from "./line";

/**
 * A property the library has no typed field for, with its exact (upper-case) name, raw value and
 * parameters (RFC 5545 §3.1). The value is kept as written, so it is generated again unchanged.
 */
export type IcsUnknownProperty = Line & { name: string };

/**
 * A component the library has no converter for: an IANA component (`iana-comp`) or an X- component
 * (`x-comp`, RFC 5545 §3.6), with all its properties and sub-components in document order.
 */
export type IcsUnknownComponent = {
  /** Upper-case component name, e.g. `VAVAILABILITY` or `X-FOO`. */
  name: string;
  properties: IcsUnknownProperty[];
  components: IcsUnknownComponent[];
};

/**
 * Fields every component carries besides its typed values, so that unknown content survives a round trip.
 */
export type IcsUnknownComponentValues = {
  /**
   * IANA properties without a typed field (RFC 5545 §3.8.8.1), keyed by their upper-case name.
   * Every occurrence is kept in document order.
   */
  iana?: Record<string, Line[]>;
  /** Unknown IANA and X- components (RFC 5545 §3.6) in document order. */
  unknownComponents?: IcsUnknownComponent[];
};

/**
 * Parameters (RFC 5545 §3.2) of a value that it has no typed field for. Every property allows
 * `other-param`; these are generated again unchanged.
 */
export type IcsOtherParameters = {
  /** X- parameters, keyed by their upper-case name, e.g. `X-NUM-GUESTS`. */
  nonStandard?: LineOptions;
  /** Other IANA parameters, keyed by their upper-case name, e.g. `LANGUAGE` or `EMAIL`. */
  iana?: LineOptions;
};
