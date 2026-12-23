import type { IcsOtherParameters, LineOptions } from "@/types";

import type { GenerateIcsOption } from "./generateOptions";

/** Turns a parameter record into options for `generateIcsOptions`, in record order. */
export const getIcsLineOptions = (
  options: LineOptions | undefined
): GenerateIcsOption[] =>
  options
    ? Object.entries(options).map(([key, value]) => ({ key, value }))
    : [];

/** The other parameters of a value (RFC 5545 §3.2): IANA parameters first, then X- parameters. */
export const getIcsOtherParameterOptions = (
  value: IcsOtherParameters | undefined
): GenerateIcsOption[] => [
  ...getIcsLineOptions(value?.iana),
  ...getIcsLineOptions(value?.nonStandard),
];
