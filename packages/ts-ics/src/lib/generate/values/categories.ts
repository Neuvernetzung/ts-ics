import { generateIcsLine } from "../utils/addLine";
import { escapeTextString } from "../utils/escapeText";

export const generateIcsCategories = (icsKey: string, value: string[]) =>
  generateIcsLine(icsKey, value.map(escapeTextString).join(","));
