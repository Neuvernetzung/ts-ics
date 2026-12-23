import type { IcsTimezoneName } from "@/types";

import { escapeTextString } from "../utils/escapeText";
import { generateIcsProperty } from "./property";

/** Writes one TZNAME line with its `LANGUAGE` and other parameters (RFC 5545 §3.8.3.2). */
export const generateIcsTimezoneName = (icsKey: string, name: IcsTimezoneName) =>
  generateIcsProperty(
    icsKey,
    name,
    escapeTextString(name.value),
    [name.language && { key: "LANGUAGE", value: name.language }].filter(
      (v) => !!v
    )
  );
