import type {
  ConvertAttachment,
  IcsAttachment,
} from "@/types/values/attachment";
import { getLineOptionValue } from "../utils/options";
import { standardValidate } from "../utils/standardValidate";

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
        }
      : {
          type: "uri",
          url: line.value,
          formatType: getLineOptionValue(line.options, "FMTTYPE"),
        };

  return standardValidate(schema, attachment);
};
