import type { IcsConference } from "@/types";

import { generateIcsProperty } from "./property";

/** Writes one CONFERENCE line with `VALUE=URI` and its `FEATURE`, `LABEL`, `LANGUAGE` and other parameters (RFC 7986 §5.11). */
export const generateIcsConference = (
  icsKey: string,
  conference: IcsConference
) =>
  generateIcsProperty(
    icsKey,
    conference,
    conference.value,
    [
      { key: "VALUE", value: "URI" },
      conference.features &&
        conference.features.length > 0 && {
          key: "FEATURE",
          value: conference.features,
        },
      conference.label && { key: "LABEL", value: conference.label },
      conference.language && { key: "LANGUAGE", value: conference.language },
    ].filter((v) => !!v)
  );
