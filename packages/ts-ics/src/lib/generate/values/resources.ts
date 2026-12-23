import type { IcsResources } from "@/types";

import { escapeTextString } from "../utils/escapeText";
import { generateIcsProperty } from "./property";

/** Writes one RESOURCES line with its `ALTREP`, `LANGUAGE` and other parameters (RFC 5545 §3.8.1.10). */
export const generateIcsResources = (
  icsKey: string,
  resources: IcsResources
) =>
  generateIcsProperty(
    icsKey,
    resources,
    resources.value.map(escapeTextString).join(","),
    [
      resources.altRep && {
        key: "ALTREP",
        value: resources.altRep,
        quoted: true,
      },
      resources.language && { key: "LANGUAGE", value: resources.language },
    ].filter((v) => !!v)
  );
