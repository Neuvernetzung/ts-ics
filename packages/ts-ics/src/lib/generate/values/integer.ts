import type { IcsProperty } from "@/types";

import { generateIcsProperty } from "./property";

export const generateIcsInteger = (
  icsKey: string,
  integer: IcsProperty<number>
) => generateIcsProperty(icsKey, integer, Math.trunc(integer.value).toString());
