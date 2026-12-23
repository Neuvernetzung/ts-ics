import type { ConvertFreeBusyTime } from "@/types";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";
import { convertIcsDateTime } from "./date";
import { convertIcsDuration } from "./duration";

export const convertIcsFreeBusyTime: ConvertFreeBusyTime = (schema, line) =>
  standardValidate(schema, {
    // FBTYPE values are case-insensitive (RFC 5545 §3.2): FREE, BUSY, BUSY-UNAVAILABLE, BUSY-TENTATIVE, iana-token or x-name.
    type: getLineOptionValue(line.options, "FBTYPE")?.toUpperCase(),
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
