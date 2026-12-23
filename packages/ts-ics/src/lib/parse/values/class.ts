import type { ConvertClass } from "@/types";
import { standardValidate } from "../utils/standardValidate";

// CLASS values are case-insensitive (RFC 5545 §2): PUBLIC, PRIVATE, CONFIDENTIAL, iana-token or x-name.
export const convertIcsClass: ConvertClass = (schema, line) =>
  standardValidate(schema, line.value.toUpperCase());
