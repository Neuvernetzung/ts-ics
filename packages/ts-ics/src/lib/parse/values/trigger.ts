import type { ConvertTrigger, IcsTriggerRelation, IcsTrigger } from "@/types";

import { convertIcsDuration } from "./duration";
import { convertIcsTimeStamp } from "./timeStamp";
import { getLineOptionValue } from "../utils/options";
import { standardValidate } from "../utils/standardValidate";

export const convertIcsTrigger: ConvertTrigger = (schema, line, options) => {
  // https://www.rfc-editor.org/rfc/rfc5545#section-3.8.6.3
  // The default value type is DURATION; an absolute trigger is marked with VALUE=DATE-TIME.
  const valueType = getLineOptionValue(line.options, "VALUE");

  if (valueType === "DATE-TIME" || valueType === "DATE") {
    const trigger: IcsTrigger = {
      type: "absolute",
      value: convertIcsTimeStamp(undefined, line, options),
    };

    return standardValidate(schema, trigger);
  }

  const related = getLineOptionValue(line.options, "RELATED") as IcsTriggerRelation | undefined;

  const trigger: IcsTrigger = {
    type: "relative",
    value: convertIcsDuration(undefined, line),
    ...(related && { options: { related } }),
  };

  return standardValidate(schema, trigger);
};
