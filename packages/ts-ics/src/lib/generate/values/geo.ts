import type { IcsGeo, IcsProperty } from "@/types";

import { generateIcsFloat } from "./float";
import { generateIcsProperty } from "./property";

/** Generates GEO as `latitude;longitude` (RFC 5545 §3.8.1.6). */
export const generateIcsGeo = (icsKey: string, geo: IcsProperty<IcsGeo>) =>
  generateIcsProperty(
    icsKey,
    geo,
    `${generateIcsFloat(geo.value.lat)};${generateIcsFloat(geo.value.lon)}`
  );
