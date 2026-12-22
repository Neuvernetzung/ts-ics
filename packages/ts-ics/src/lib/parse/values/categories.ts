import type { Line } from "@/types";
import { unescapeTextString } from "../utils/unescapeText";

// https://www.rfc-editor.org/rfc/rfc5545#section-3.8.1.2
// CATEGORIES is a list of TEXT values separated by COMMA. A comma inside a
// value is escaped as "\,", so the list is split only at unescaped commas
// and every value is unescaped afterwards.
export const splitIcsTextList = (value: string): string[] => {
  const values: string[] = [];
  let current = "";

  for (let i = 0; i < value.length; i++) {
    const char = value[i];

    if (char === "\\" && i + 1 < value.length) {
      current += char + value[i + 1];
      i++;
      continue;
    }

    if (char === ",") {
      values.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current);

  return values.map(unescapeTextString);
};

export const convertIcsCategories = (line: Line): string[] =>
  splitIcsTextList(line.value).filter((value) => value !== "");
