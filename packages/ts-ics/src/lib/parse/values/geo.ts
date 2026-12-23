import type { ConvertGeo } from "@/types";
import { standardValidate } from "../utils/standardValidate";

// FLOAT: an optional sign, digits and an optional fraction (RFC 5545 §3.3.7).
const FLOAT_REGEX = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

const parseIcsFloat = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed && FLOAT_REGEX.test(trimmed)
    ? Number.parseFloat(trimmed)
    : Number.NaN;
};

/**
 * Converts GEO, `latitude;longitude` as two FLOATs (RFC 5545 §3.8.1.6).
 * A value that is not two FLOATs gives `NaN`, which a schema rejects.
 */
export const convertIcsGeo: ConvertGeo = (schema, line) => {
  const parts = line.value.split(";");

  return standardValidate(schema, {
    lat: parts.length === 2 ? parseIcsFloat(parts[0]) : Number.NaN,
    lon: parts.length === 2 ? parseIcsFloat(parts[1]) : Number.NaN,
  });
};
