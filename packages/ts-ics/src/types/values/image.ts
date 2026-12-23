import type { IcsOtherParameters } from "../unknown";

/** The display types of RFC 7986 §6.1. */
export const imageDisplayTypes = [
  "BADGE",
  "GRAPHIC",
  "FULLSIZE",
  "THUMBNAIL",
] as const;

export type IcsImageDisplayTypes = typeof imageDisplayTypes;
export type IcsImageDisplayType = IcsImageDisplayTypes[number];

/**
 * IMAGE: an image as URI or inline BASE64 data, with the `FMTTYPE`, `ALTREP` and `DISPLAY`
 * parameters (RFC 7986 §5.10). The property may occur several times.
 */
export type IcsImage = IcsOtherParameters & {
  /** FMTTYPE: media type of the image, e.g. `image/png` (RFC 5545 §3.2.8). */
  formatType?: string;
  /** ALTREP: URI of an alternate representation, e.g. a link target for the image (RFC 5545 §3.2.1). */
  altRep?: string;
  /**
   * DISPLAY: how the image is meant to be shown (RFC 7986 §6.1), upper-cased.
   * Missing means `BADGE`. IANA and X- types are kept as they are.
   */
  display?: (IcsImageDisplayType | (string & {}))[];
} & (
    | {
        /** `VALUE=URI`: the image is referenced by `url`. */
        type: "uri";
        url: string;
        binary?: never;
      }
    | {
        /** `VALUE=BINARY;ENCODING=BASE64`: the image is inlined in `binary`. */
        type: "binary";
        url?: never;
        /** BASE64 encoded image data. */
        binary: string;
      }
  );
