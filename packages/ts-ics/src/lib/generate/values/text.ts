import type { IcsText } from "@/types";

import { escapeTextString } from "../utils/escapeText";
import { generateIcsProperty } from "./property";

export const generateIcsText = (icsKey: string, text: IcsText) =>
  generateIcsProperty(
    icsKey,
    text,
    escapeTextString(text.value),
    [
      text.altRep && { key: "ALTREP", value: text.altRep, quoted: true },
      text.language && { key: "LANGUAGE", value: text.language },
    ].filter((v) => !!v)
  );
