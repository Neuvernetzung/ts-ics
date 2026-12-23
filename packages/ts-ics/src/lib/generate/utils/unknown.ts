import type {
  IcsUnknownComponent,
  IcsUnknownComponentValues,
  IcsUnknownProperty,
  Line,
} from "@/types";

import { formatIcsLine, generateIcsLine } from "./addLine";
import { generateIcsOptions } from "./generateOptions";
import { getIcsLineOptions } from "./otherParameters";
import { assertIcsName } from "./sanitize";

/** Writes a kept property unchanged: name, parameters and raw value. */
export const generateIcsUnknownLine = (name: string, line: Line) =>
  generateIcsLine(
    assertIcsName(name),
    line.value,
    generateIcsOptions(getIcsLineOptions(line.options))
  );

export const generateIcsUnknownProperty = (property: IcsUnknownProperty) =>
  generateIcsUnknownLine(property.name, property);

/** Writes a kept IANA or X- component with its properties and sub-components (RFC 5545 §3.6). */
export const generateIcsUnknownComponent = (
  component: IcsUnknownComponent
): string => {
  const name = assertIcsName(component.name);

  let icsString = formatIcsLine(`BEGIN:${name}`);

  for (const property of component.properties ?? [])
    icsString += generateIcsUnknownProperty(property);

  for (const child of component.components ?? [])
    icsString += generateIcsUnknownComponent(child);

  icsString += formatIcsLine(`END:${name}`);

  return icsString;
};

/** Writes the IANA properties and unknown components a component keeps. */
export const generateIcsUnknownComponentValues = (
  values: IcsUnknownComponentValues
) => {
  let icsString = "";

  if (values.iana)
    for (const [name, lines] of Object.entries(values.iana))
      for (const line of lines ?? []) icsString += generateIcsUnknownLine(name, line);

  for (const component of values.unknownComponents ?? [])
    icsString += generateIcsUnknownComponent(component);

  return icsString;
};
