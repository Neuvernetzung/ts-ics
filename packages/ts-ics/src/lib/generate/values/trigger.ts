import type { IcsTrigger } from "@/types";

import { generateIcsDuration } from "./duration";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsLine } from "../utils/addLine";
import { generateIcsOptions } from "../utils/generateOptions";
import { generateIcsUtcDateTime } from "./date";

export const generateIcsTrigger = (trigger: IcsTrigger) => {
  // https://www.rfc-editor.org/rfc/rfc5545#section-3.8.6.3
  // An absolute trigger MUST be a UTC DATE-TIME and needs VALUE=DATE-TIME, since the default value type is DURATION.
  if (trigger.type === "absolute") {
    return generateIcsLine(
      "TRIGGER",
      generateIcsUtcDateTime(trigger.value?.date),
      generateIcsOptions([
        { key: "VALUE", value: "DATE-TIME" },
        ...getIcsOtherParameterOptions(trigger),
      ])
    );
  }

  if (trigger.type === "relative") {
    const options = generateIcsOptions(
      [
        trigger.options?.related && {
          key: "RELATED",
          value: trigger.options.related,
        },
        ...getIcsOtherParameterOptions(trigger),
      ].filter((v) => !!v)
    );

    return generateIcsLine(
      "TRIGGER",
      generateIcsDuration(trigger.value),
      options
    );
  }
};
