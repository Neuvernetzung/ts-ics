import type { IcsImage, Line } from "@/types";
import { getLineOptionValue, getLineOptionValues } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";

// Parameters read into typed fields; all others are kept as other parameters (RFC 7986 §5.10).
const IMAGE_PARAMETERS = [
  "VALUE",
  "ENCODING",
  "FMTTYPE",
  "ALTREP",
  "DISPLAY",
] as const;

/**
 * Converts one IMAGE line: a URI, or BASE64 data with `VALUE=BINARY`, with its `FMTTYPE`, `ALTREP`,
 * `DISPLAY` and other parameters (RFC 7986 §5.10). A line without a value is dropped.
 */
export const convertIcsImage = (line: Line): IcsImage | undefined => {
  if (line.value === "") return undefined;

  const valueType = getLineOptionValue(line.options, "VALUE")?.toUpperCase();

  const image: IcsImage =
    valueType === "BINARY"
      ? { type: "binary", binary: line.value }
      : { type: "uri", url: line.value };

  const formatType = getLineOptionValue(line.options, "FMTTYPE");
  const altRep = getLineOptionValue(line.options, "ALTREP");
  // DISPLAY values are case-insensitive (RFC 5545 §3.2): BADGE, GRAPHIC, FULLSIZE, THUMBNAIL, iana-token or x-name.
  const display = getLineOptionValues(line.options, "DISPLAY")
    ?.filter((value) => value !== "")
    .map((value) => value.toUpperCase());

  if (formatType !== undefined) image.formatType = formatType;
  if (altRep !== undefined) image.altRep = altRep;
  if (display && display.length > 0) image.display = display;

  return {
    ...image,
    ...getIcsOtherParameters(line.options, IMAGE_PARAMETERS),
  };
};
