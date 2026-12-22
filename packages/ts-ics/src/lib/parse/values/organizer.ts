import type { ConvertOrganizer } from "@/types/values/organizer";

import { getLineOptionValue } from "../utils/options";
import { replaceMailTo } from "../utils/replaceMailTo";
import { standardValidate } from "../utils/standardValidate";

export const convertIcsOrganizer: ConvertOrganizer = (schema, line) => {
  const sentBy = getLineOptionValue(line.options, "SENT-BY");

  return standardValidate(schema, {
    name: getLineOptionValue(line.options, "CN"),
    dir: getLineOptionValue(line.options, "DIR"),
    sentBy: sentBy ? replaceMailTo(sentBy) : undefined,
    email: replaceMailTo(line.value),
  });
};
