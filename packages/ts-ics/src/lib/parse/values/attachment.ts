import type {
  ConvertAttachment,
  IcsAttachment,
} from "@/types/values/attachment";
import { getLineOptionValue } from "../utils/options";
import { getIcsOtherParameters } from "../utils/otherParameters";
import { standardValidate } from "../utils/standardValidate";

// Parameters read into typed fields; all others are kept as other parameters (RFC 5545 §3.8.1.1).
const ATTACHMENT_PARAMETERS = ["ENCODING", "FMTTYPE", "VALUE"] as const;

export const convertIcsAttachment: ConvertAttachment = (schema, line) => {
  const valueType = getLineOptionValue(line.options, "VALUE");

  const attachment: IcsAttachment =
    valueType === "BINARY"
      ? {
          type: "binary",
          encoding:
            (getLineOptionValue(
              line.options,
              "ENCODING"
            ) as IcsAttachment["encoding"]) || "BASE64",
          binary: line.value,
          value: valueType,
          formatType: getLineOptionValue(line.options, "FMTTYPE"),
        }
      : {
          type: "uri",
          url: line.value,
          formatType: getLineOptionValue(line.options, "FMTTYPE"),
        };

  return standardValidate(schema, {
    ...attachment,
    ...getIcsOtherParameters(line.options, ATTACHMENT_PARAMETERS),
  });
};
