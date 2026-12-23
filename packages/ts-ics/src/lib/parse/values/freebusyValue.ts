import type { ConvertFreeBusyTime, FreeBusyType } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";
import { convertIcsDateTime } from "./date";
import { convertIcsDuration } from "./duration";

export const convertIcsFreeBusyTime: ConvertFreeBusyTime = (schema, line) =>
  standardValidate(schema, {
    type: getLineOptionValue(line.options, "FBTYPE") as FreeBusyType | undefined,
    values: line.value.split(",").map((v) => {
      const [startString, durationOrEndString] = v.split("/");

      const start = convertIcsDateTime(undefined, { value: startString });

      if (/^[+-]?P/.test(durationOrEndString)) {
        const duration = convertIcsDuration(undefined, {
          value: durationOrEndString,
        });
        return { start, duration };
      }

      const end = convertIcsDateTime(undefined, { value: durationOrEndString });

      return { start, end };
    }),
    ...getIcsOtherParameters(line.options, ["FBTYPE"]),
  });
