import type { IcsImage } from "@/types";

import { generateIcsProperty } from "./property";

/**
 * Writes one IMAGE line with `VALUE=URI`, or `VALUE=BINARY;ENCODING=BASE64` for inline data, and its
 * `FMTTYPE`, `ALTREP`, `DISPLAY` and other parameters (RFC 7986 §5.10).
 */
export const generateIcsImage = (icsKey: string, image: IcsImage) => {
  const isBinary = image.type === "binary";

  return generateIcsProperty(
    icsKey,
    image,
    isBinary ? image.binary : image.url,
    [
      { key: "VALUE", value: isBinary ? "BINARY" : "URI" },
      isBinary && { key: "ENCODING", value: "BASE64" },
      image.formatType && { key: "FMTTYPE", value: image.formatType },
      image.altRep && { key: "ALTREP", value: image.altRep, quoted: true },
      image.display &&
        image.display.length > 0 && { key: "DISPLAY", value: image.display },
    ].filter((v) => !!v)
  );
};
