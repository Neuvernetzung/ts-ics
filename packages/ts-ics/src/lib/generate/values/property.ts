import type { IcsOtherParameters } from "@/types";

import { generateIcsLine } from "../utils/addLine";
import {
  generateIcsOptions,
  type GenerateIcsOptionsProps,
} from "../utils/generateOptions";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";

/**
 * Generates a property line from its already formatted value: the typed `options` first,
 * then the other parameters of the property (RFC 5545 §3.2).
 */
export const generateIcsProperty = (
  icsKey: string,
  property: IcsOtherParameters,
  value: string | undefined,
  options: GenerateIcsOptionsProps = []
) =>
  generateIcsLine(
    icsKey,
    value,
    generateIcsOptions([...options, ...getIcsOtherParameterOptions(property)])
  );
