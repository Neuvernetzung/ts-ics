import type { IcsProperty } from "./property";

/** The relationship types of RFC 5545 §3.2.15. */
export const relationTypes = ["PARENT", "CHILD", "SIBLING"] as const;

export type IcsRelationTypes = typeof relationTypes;
export type IcsRelationType = IcsRelationTypes[number];

/**
 * RELATED-TO: the UID of a related component, with the `RELTYPE` parameter (RFC 5545 §3.8.4.5).
 * The property may occur several times.
 */
export type IcsRelatedTo = IcsProperty<string> & {
  /**
   * RELTYPE: how the component relates to the referenced one (RFC 5545 §3.2.15).
   * Missing means `PARENT`. IANA and X- types are kept as they are.
   */
  relationType?: IcsRelationType | (string & {});
};
