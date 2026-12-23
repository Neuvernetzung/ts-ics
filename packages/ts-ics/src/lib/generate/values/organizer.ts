import type { IcsOrganizer } from "@/types/values/organizer";

import { generateIcsMail } from "./mail";
import { generateIcsLine } from "../utils/addLine";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsOptions } from "../utils/generateOptions";

export const generateIcsOrganizer = (organizer: IcsOrganizer) => {
  const options = generateIcsOptions(
    [
      organizer.dir && { key: "DIR", value: organizer.dir, quoted: true },
      organizer.name && { key: "CN", value: organizer.name },
      organizer.language && { key: "LANGUAGE", value: organizer.language },
      organizer.sentBy && {
        key: "SENT-BY",
        value: generateIcsMail(organizer.sentBy),
        quoted: true,
      },
      ...getIcsOtherParameterOptions(organizer),
    ].filter((v) => !!v)
  );

  return generateIcsLine(
    "ORGANIZER",
    generateIcsMail(organizer.email),
    options
  );
};
