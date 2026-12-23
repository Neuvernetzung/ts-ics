import type { IcsRelatedTo } from "@/types";

import { generateIcsProperty } from "./property";

/** Writes one RELATED-TO line with its `RELTYPE` and other parameters (RFC 5545 §3.8.4.5). */
export const generateIcsRelatedTo = (icsKey: string, relatedTo: IcsRelatedTo) =>
  generateIcsProperty(
    icsKey,
    relatedTo,
    relatedTo.value,
    [
      relatedTo.relationType && {
        key: "RELTYPE",
        value: relatedTo.relationType,
      },
    ].filter((v) => !!v)
  );
