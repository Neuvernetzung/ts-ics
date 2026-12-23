import type { IcsAttachment } from "@/types/values/attachment";

import { generateIcsLine } from "../utils/addLine";
import { getIcsOtherParameterOptions } from "../utils/otherParameters";
import { generateIcsOptions } from "../utils/generateOptions";

/**
 * Moves the deprecated `attach` string into `attachments` as a URI
 * attachment, placed first, unless `attachments` already holds that URI.
 */
export const migrateIcsAttach = <
  T extends { attach?: string; attachments?: IcsAttachment[] },
>(
  data: T
): T => {
  if (data.attach === undefined || data.attach === null) return data;

  const { attach, ...rest } = data;
  const attachments = rest.attachments ?? [];

  if (
    attachments.some(
      (attachment) => attachment.type === "uri" && attachment.url === attach
    )
  )
    return rest as T;

  return {
    ...rest,
    attachments: [{ type: "uri", url: attach }, ...attachments],
  } as T;
};

export const generateIcsAttachment =(attachment: IcsAttachment) => {
  if (attachment.type === "uri") {
    const options = generateIcsOptions(
      [
        attachment.formatType && {
          key: "FMTTYPE",
          value: attachment.formatType,
        },
        ...getIcsOtherParameterOptions(attachment),
      ].filter((v) => !!v)
    );

    return generateIcsLine("ATTACH", attachment.url, options);
  }

  if (attachment.type === "binary") {
    const options = generateIcsOptions(
      [
        attachment.value && { key: "VALUE", value: attachment.value },
        attachment.encoding && { key: "ENCODING", value: attachment.encoding },
        attachment.formatType && {
          key: "FMTTYPE",
          value: attachment.formatType,
        },
        ...getIcsOtherParameterOptions(attachment),
      ].filter((v) => !!v)
    );

    return generateIcsLine("ATTACH", attachment.binary, options);
  }

  throw Error(`IcsAttachment has no type! ${JSON.stringify(attachment)}`);
};
