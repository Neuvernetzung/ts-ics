import type { IcsCategories } from "@/types";

import { escapeTextString } from "../utils/escapeText";
import { generateIcsProperty } from "./property";

/** Writes one CATEGORIES line with its `LANGUAGE` and other parameters (RFC 5545 §3.8.1.2). */
export const generateIcsCategories = (
  icsKey: string,
  categories: IcsCategories
) =>
  generateIcsProperty(
    icsKey,
    categories,
    categories.value.map(escapeTextString).join(","),
    [
      categories.language && { key: "LANGUAGE", value: categories.language },
    ].filter((v) => !!v)
  );
